/* The five programs that draw everything. One unit is one CSS pixel, measured from the middle of the canvas, y up;
   uCam is how far the viewer stands away.  */

const LENS = /* glsl */ `
uniform vec2 uView;
uniform float uCam;
vec4 see(vec3 p) {
  float w = 1. - p.z / uCam;
  return vec4(p.xy * 2. / uView, -p.z / 3000. * w, w);
}`;

/** How far a point is from the edge of a rounded block (below 0: inside), and an even grain. */
const HELP = /* glsl */ `
float away(vec2 p, vec2 h, float r) {
  vec2 q = abs(p) - h + r;
  return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r;
}
float noise(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * .1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
`;

/** How many shadow makers an object can have. */
export const SHADES = 12;

/* ---------- solid parts ----------
   Shadows are worked out on the spot: for every point that faces up, how close the line from there to the lamp
   passes to each shadow maker (a rounded block from height y0 to y1). No second pass over the scene, and they get
   softer by themselves the further a part is lifted. */
export const SOLID = [
  /* glsl */ `
layout(location=0) in vec3 aPos;
layout(location=1) in vec4 aNor;
layout(location=2) in vec4 aCol;
uniform mat4 uRoot, uPart;
${LENS}
out vec3 vAt;
out vec3 vUp;
out vec4 vCol;
out float vLit;
void main() {
  vec4 at = uPart * vec4(aPos, 1.);
  vec4 world = uRoot * at;
  vAt = at.xyz;
  vUp = mat3(uPart) * aNor.xyz;
  vLit = aNor.w;
  vCol = aCol;
  gl_Position = see(world.xyz);
}`,
  /* glsl */ `
in vec3 vAt;
in vec3 vUp;
in vec4 vCol;
in float vLit;
uniform vec3 uTint, uInk, uLamp, uEye;
uniform float uSolid, uAlpha, uGrain, uDeep, uShine;
uniform vec3 uBelow, uAbove, uKey; // light from below, from above, and from the lamp
uniform vec4 uTouch; // the pointer in pixels of the canvas, how wide its light is, how strong
uniform int uShades;
uniform vec4 uShadeAt[${SHADES}]; // middle x, z, half width, half depth
uniform vec4 uShadeUp[${SHADES}]; // corner radius, y0, y1, strength
out vec4 colour;

${HELP}vec3 linear(vec3 c) { return c * (c * (c * .305306 + .682171) + .012523); }
void main() {
  // condensing out of dots, or dissolving into them
  if (uSolid < 1. && noise(floor(gl_FragCoord.xy / uGrain)) > uSolid) discard;
  vec3 base = linear(mix(vCol.rgb * uTint, uInk, vCol.a));
  vec3 n = normalize(vUp);

  float shade = 1.;
  float corner = 1.;
  if (n.y > .6 && vLit < .5) {
    vec2 lean = uLamp.xz / uLamp.y;
    for (int i = 0; i < ${SHADES}; i++) {
      if (i >= uShades) break;
      vec4 up = uShadeUp[i];
      if (up.z <= vAt.y + .6) continue;
      float from = max(up.y - vAt.y, 0.);
      float to = up.z - vAt.y;
      float d = 1e4;
      for (int k = 0; k < 4; k++) {
        float h = mix(from, to, float(k) / 3.);
        d = min(d, away(vAt.xz + lean * h - uShadeAt[i].xy, uShadeAt[i].zw, up.x));
      }
      float soft = 1.6 + from * .16;
      shade *= 1. - up.w * uDeep * (1. - smoothstep(-soft, soft, d));
      if (from < 1.) corner = min(corner, .72 + .28 * smoothstep(0., 13., away(vAt.xz - uShadeAt[i].xy, uShadeAt[i].zw, up.x)));
    }
  }

  float key = max(dot(n, uLamp), 0.) * shade;
  vec3 half_ = normalize(uLamp + uEye);
  float shine = pow(max(dot(n, half_), 0.), 30.) * shade;
  float edge = pow(1. - max(dot(n, uEye), 0.), 4.);
  vec3 light = mix(uBelow, uAbove, n.y * .5 + .5) * corner + uKey * key;
  vec2 off = (gl_FragCoord.xy - uTouch.xy) / uTouch.z;
  light += vec3(.62, .56, .66) * exp(-dot(off, off) * 3.) * uTouch.w * (.3 + .7 * max(dot(n, uEye), 0.));
  light += (vec3(.1, .08, .2) * max(n.x, 0.) * .5 + vec3(.5, .18, .12) * max(n.x * n.z, 0.) * .16) * uShine;
  vec3 c = base * light + vec3(1., .97, .98) * shine * .2 * (1. - vCol.a) + uAbove * edge * .16 * uShine;
  c = mix(c, base, vLit);
  colour = vec4(pow(c, vec3(.4545)) * uAlpha, uAlpha);
}`,
];

/* ---------- parts made of glass (the layers of the box) ----------
   What has been drawn so far lies in uBehind. The glass shows it a little blurred, bent towards the middle near its edges
   and split into colours there, tints it, and catches the light along its rim. */
export const GLASS = [
  SOLID[0],
  /* glsl */ `
in vec3 vAt;
in vec3 vUp;
in vec4 vCol;
in float vLit;
uniform mat4 uRoot;
uniform sampler2D uBehind;
uniform vec4 uFrame; // the piece of the canvas that uBehind shows: left, bottom, width, height in pixels
uniform vec4 uSlab;  // the height it stands at, how thick it is, half its width, the radius of its corners
uniform vec3 uLamp, uEye;
uniform float uSolid, uGrain, uDpr;
uniform vec4 uTouch;
uniform int uShades;
uniform vec4 uShadeAt[${SHADES}];
uniform vec4 uShadeUp[${SHADES}];
out vec4 colour;
${HELP}
void main() {
  if (uSolid < 1. && noise(floor(gl_FragCoord.xy / uGrain)) > uSolid) discard;
  if (vLit > .5) {
    colour = vec4(vCol.rgb, 1.);
    return;
  }
  vec3 n = normalize(vUp);
  float level = smoothstep(.5, .95, n.y); // 1 on the upper side, 0 on the sides around it
  float up = clamp((vAt.y - uSlab.x) / uSlab.y, 0., 1.);
  float deep = -away(vAt.xz, vec2(uSlab.z), uSlab.w); // how far in from the edge
  vec2 q = max(abs(vAt.xz) - uSlab.z + uSlab.w, 0.);
  vec2 way = length(q) > .001 ? normalize(q) * sign(vAt.xz) : vec2(0.); // towards the nearest edge
  float bent = 1. - smoothstep(0., uSlab.w, deep);
  bent *= bent;

  vec3 bend = mix(vec3(n.x, up - .5, n.z) * .7, vec3(way.x, 0., way.y) * bent, level);
  vec2 push = (mat3(uRoot) * bend).xy * -34. * uDpr;
  vec3 sum = vec3(0.);
  float cover = 0.;
  for (int k = -2; k <= 2; k++) {
    float f = float(k);
    vec2 px = gl_FragCoord.xy - uFrame.xy + push * (1. + f * .07) + vec2(cos(f * 2.4), sin(f * 2.4)) * 1.6 * uDpr;
    vec4 b = textureLod(uBehind, px / uFrame.zw, 1.3);
    sum += b.rgb * vec3(k <= 0 ? 1. : 0., abs(k) <= 1 ? 1. : 0., k >= 0 ? 1. : 0.);
    cover += abs(k) <= 1 ? b.a : 0.;
  }
  cover /= 3.;
  vec3 back = min(sum / 3., vec3(cover));

  float shade = 1.;
  if (n.y > .6) {
    vec2 lean = uLamp.xz / uLamp.y;
    for (int i = 0; i < ${SHADES}; i++) {
      if (i >= uShades) break;
      vec4 s = uShadeUp[i];
      if (s.z <= vAt.y + .6) continue;
      float from = max(s.y - vAt.y, 0.);
      float d = min(away(vAt.xz + lean * from - uShadeAt[i].xy, uShadeAt[i].zw, s.x), away(vAt.xz + lean * (s.z - vAt.y) - uShadeAt[i].xy, uShadeAt[i].zw, s.x));
      float soft = 3. + from * .16;
      shade *= 1. - s.w * (1. - smoothstep(-soft, soft, d));
    }
  }

  vec3 tint = pow(vCol.rgb, vec3(1.7));
  float body = mix(.5, .28 + .2 * bent, level);
  vec4 c = vec4(tint * body, body) + vec4(back, cover) * (1. - body);
  float dark = (1. - shade) * .26;
  c = vec4(tint * .3 * dark, dark) + c * (1. - dark);

  float faces = dot(way, normalize(uLamp.xz)) * .5 + .5; // 1 = this edge looks towards the lamp
  float across = dot(vAt.xz, vec2(.7071, -.7071)) / uSlab.z + uEye.x * 1.2; // moves when the box is turned
  float wide = (across - .1) * 3.2;
  float thin = (across - .55) * 9.;
  float w = level * ((1. - smoothstep(1.5, 8., deep)) * mix(.25, .9, faces) + bent * (1. - faces) * .3 + exp(-wide * wide) * .16 + exp(-thin * thin) * .12);
  w += (1. - level) * ((1. - smoothstep(0., .22, up)) * .28 + smoothstep(.74, 1., up) * .55);
  w += pow(max(dot(n, normalize(uLamp + uEye)), 0.), 60.) * .5 + pow(1. - max(dot(n, uEye), 0.), 3.) * .22;
  vec2 off = (gl_FragCoord.xy - uTouch.xy) / uTouch.z;
  w = clamp(w + exp(-dot(off, off) * 3.) * uTouch.w * .6, 0., .92);
  colour = vec4(vec3(w), w) + c * (1. - w);
}`,
];

/* ---------- light around a lit frame ---------- */
export const GLOW = [
  /* glsl */ `
uniform mat4 uRoot;
uniform vec3 uAt;
uniform vec2 uHalf;
${LENS}
out vec2 vAt;
void main() {
  vAt = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.;
  vAt *= uHalf + 80.;
  gl_Position = see((uRoot * vec4(uAt + vec3(vAt.x, 0., vAt.y), 1.)).xyz);
}`,
  /* glsl */ `
in vec2 vAt;
uniform vec2 uHalf;
uniform vec3 uTint;
uniform float uPower;
out vec4 colour;
void main() {
  vec2 in_ = uHalf - abs(vAt); // how far inside, from either side; blended softly where the two meet in a corner
  float h = clamp(.5 + .5 * (in_.y - in_.x) / 40., 0., 1.);
  float inside = mix(in_.y, in_.x, h) - 40. * h * (1. - h);
  vec2 q = max(abs(vAt) - uHalf + 22., 0.);
  float d = inside > 4. ? inside : abs(length(q) - 22.);
  float edge = 1. - smoothstep(24., 78., d);
  float wide = inside > 0. ? .035 : .1; // most of it falls outwards
  float k = (exp(-d / 6.) * .26 + exp(-d / 24.) * wide) * edge * uPower;
  colour = vec4(uTint * k, k);
}`,
];

/* ---------- words and the logo, printed on a side ---------- */
export const PRINT = [
  /* glsl */ `
uniform mat4 uRoot;
uniform vec3 uAt, uAcross, uDown;
uniform vec4 uPiece; // left, top, width, height of the picture to use
${LENS}
out vec2 vAt;
void main() {
  vec2 k = vec2(gl_VertexID & 1, gl_VertexID >> 1);
  vAt = uPiece.xy + k * uPiece.zw;
  gl_Position = see((uRoot * vec4(uAt + uAcross * (k.x - .5) + uDown * (k.y - .5), 1.)).xyz);
  gl_Position.z -= .0004 * gl_Position.w;
}`,
  /* glsl */ `
in vec2 vAt;
uniform sampler2D uPicture;
uniform float uAlpha;
out vec4 colour;
void main() { colour = texture(uPicture, vAt) * uAlpha; }`,
];

/* ---------- guides and links between parts ---------- */
export const ROPES = 32;
export const ROPE = [
  /* glsl */ `
uniform mat4 uRoot;
uniform vec3 uFrom[${ROPES}], uTo[${ROPES}];
uniform vec4 uTints[${ROPES}]; // colour; 1 = dashed, 0 = a solid line
${LENS}
out float vAlong;
flat out vec4 vTint;
void main() {
  vec3 from = uFrom[gl_InstanceID], to = uTo[gl_InstanceID];
  vec3 a = (uRoot * vec4(from, 1.)).xyz, b = (uRoot * vec4(to, 1.)).xyz;
  vec2 pa = a.xy / (1. - a.z / uCam), pb = b.xy / (1. - b.z / uCam);
  vec2 along = normalize(pb - pa + 1e-5);
  float t = float(gl_VertexID & 1);
  vTint = uTints[gl_InstanceID];
  vec2 p = mix(pa, pb, t) + vec2(-along.y, along.x) * (float(gl_VertexID >> 1) * 2. - 1.) * (vTint.a > .5 ? .95 : 1.7);
  vAlong = t * distance(pa, pb);
  gl_Position = vec4(p * 2. / uView, -mix(a.z, b.z, t) / 3000., 1.);
}`,
  /* glsl */ `
in float vAlong;
flat in vec4 vTint;
uniform float uAlpha;
out vec4 colour;
void main() {
  if (vTint.a > .5 && fract(vAlong / 8.) > .5) discard;
  colour = vec4(vTint.rgb * uAlpha, uAlpha);
}`,
];

/* ---------- the dots ----------
   Every dot knows its place in two forms and travels between them by itself on the graphics chip; the page only
   says how far the journey is (uGo). On the way it drifts a little, it makes way for the pointer, and near words it
   fades out. */
export const WORDS = 14;
export const DOTS = [
  /* glsl */ `
layout(location=0) in vec4 aFrom;
layout(location=1) in vec4 aTo;
layout(location=2) in vec4 aDot;  // size, when it sets off, and two random numbers
layout(location=3) in vec3 aTint;
uniform mat4 uA, uB;
uniform vec4 uKindA, uKindB;      // 1 = a form with its own lens, pixels per unit, size of the dots, brightness
uniform vec4 uLiftA, uLiftB;      // how far each group of dots is lifted (the layers of the box)
uniform float uGo, uDrift, uAir, uDpr;
uniform int uWords;
uniform vec4 uWord[${WORDS}];
uniform vec4 uTouch;              // the pointer, how far around it dots make way, how strongly
uniform vec2 uClear;              // dots are gone this close to words, and fully there from this far
${LENS}
out vec4 vTint;

// place on screen, brightness, size
vec4 put(mat4 m, vec4 p, vec4 lift, vec4 kind) {
  vec3 middle = m[3].xyz;
  vec3 r = (m * vec4(p.x, p.y + lift[int(p.w + .5)], p.z, 1.)).xyz - middle;
  float z = r.z / kind.y;
  float lens = 4.6 / (4.6 - z);
  if (kind.x > .5) return vec4(middle.xy + r.xy * lens, 1. - .75 * smoothstep(3.4, 6.6, 4.6 - z), lens);
  vec3 w = middle + r;
  return vec4(w.xy / (1. - w.z / uCam), 1., 1.);
}
void main() {
  float go = clamp(uGo * 1.7 - aDot.y * .7, 0., 1.);
  go = go * go * (3. - 2. * go);
  vec4 a = put(uA, aFrom, uLiftA, uKindA), b = put(uB, aTo, uLiftB, uKindB);
  vec4 p = mix(a, b, go);
  float on = 4. * go * (1. - go);
  p.xy += (aDot.zw - .5) * on * uDrift;
  // each a little differently, so the gap has no hard edge; the ones at the back less, so they show through it
  float room = uTouch.z * (.55 + .75 * aDot.z);
  vec2 off = p.xy - uTouch.xy;
  float far = length(off) + .001;
  p.xy += off / far * max(0., 1. - far / room) * room * .56 * mix(.3, 1., smoothstep(.88, 1.1, mix(a.w, b.w, go))) * uTouch.w;
  float size = aDot.x * 2.4 * mix(uKindA.z * a.w, uKindB.z * b.w, go) * uDpr;
  float light = mix(uKindA.w * a.z, uKindB.w * b.z, go) * mix(1., uAir, on);
  vec2 at = vec2(p.x, -p.y) + uView * .5;
  for (int i = 0; i < ${WORDS}; i++) {
    if (i >= uWords) break;
    vec4 w = uWord[i];
    light *= smoothstep(uClear.x, uClear.y, length(max(max(w.xy - at, at - w.zw), 0.)) - size * .5 / uDpr);
  }
  vTint = vec4(aTint, light);
  gl_PointSize = min(size, 15. * uDpr);
  gl_Position = light < .006 ? vec4(2., 2., 2., 1.) : vec4(p.xy * 2. / uView, 0., 1.);
}`,
  /* glsl */ `
in vec4 vTint;
out vec4 colour;
void main() {
  float a = vTint.a * (1. - smoothstep(.12, .5, length(gl_PointCoord - .5)));
  colour = vec4(vTint.rgb * a, a);
}`,
];

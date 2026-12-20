/* A few helpers around WebGL 2: programs, textures and the handful of matrices this site needs.
   Matrices are lists of 16 numbers, column after column. */

/** Turned by rx (nodding) after ry (around its own axis), sized s, and put at (x, y, z). */
export function pose(x, y, z, rx, ry, s) {
  const [cx, sx, cy, sy] = [Math.cos(rx), Math.sin(rx), Math.cos(ry), Math.sin(ry)];
  return new Float32Array([
    cy * s, sx * sy * s, -cx * sy * s, 0,
    0, cx * s, sx * s, 0,
    sy * s, -sx * cy * s, cx * cy * s, 0,
    x, y, z, 1,
  ]);
}

/** Where a part stands inside its object: moved, and stretched along each side. */
export const stand = (x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => new Float32Array([sx, 0, 0, 0, 0, sy, 0, 0, 0, 0, sz, 0, x, y, z, 1]);

/** The same, turned by `a` around its own axis. */
export function standTurned(x, y, z, a) {
  const [c, s] = [Math.cos(a), Math.sin(a)];
  return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, x, y, z, 1]);
}

export const apply = (m, x, y, z) => [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]];

/** A direction on screen, as the turned object sees it. */
export function within(m, [x, y, z]) {
  const s = Math.hypot(m[0], m[1], m[2]);
  return [(m[0] * x + m[1] * y + m[2] * z) / s, (m[4] * x + m[5] * y + m[6] * z) / s, (m[8] * x + m[9] * y + m[10] * z) / s];
}

export function createGL(canvas) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, depth: true, stencil: false, premultipliedAlpha: true, failIfMajorPerformanceCaveat: true });
  if (!gl) return null;
  const background = gl.getExtension("KHR_parallel_shader_compile"); // lets the page go on while programs are prepared
  const programs = [];

  function program(vertex, fragment) {
    const p = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, `#version 300 es\nprecision highp float;\nprecision highp int;\n${source}`);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    let spots = null;
    const self = {
      p,
      use() {
        if (!spots) {
          if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getAttachedShaders(p).map((s) => gl.getShaderInfoLog(s)).join("\n") || gl.getProgramInfoLog(p));
          spots = new Map();
          for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
            const { name, type } = gl.getActiveUniform(p, i);
            spots.set(name.replace("[0]", ""), [gl.getUniformLocation(p, name), type]);
          }
        }
        gl.useProgram(p);
        return self;
      },
      /** Values by name; ones the program doesn't use are skipped. */
      set(values) {
        for (const name in values) {
          const spot = spots.get(name);
          if (!spot) continue;
          const v = values[name];
          const [at, type] = spot;
          if (type === gl.FLOAT) gl.uniform1f(at, v);
          else if (type === gl.FLOAT_VEC2) gl.uniform2fv(at, v);
          else if (type === gl.FLOAT_VEC3) gl.uniform3fv(at, v);
          else if (type === gl.FLOAT_VEC4) gl.uniform4fv(at, v);
          else if (type === gl.FLOAT_MAT4) gl.uniformMatrix4fv(at, false, v);
          else gl.uniform1i(at, v);
        }
        return self;
      },
    };
    programs.push(self);
    return self;
  }

  return {
    gl, program,
    /** All programs are prepared, so the first picture won't stutter. */
    ready: () => !background || programs.every(({ p }) => gl.getProgramParameter(p, background.COMPLETION_STATUS_KHR)),
    buffer(data, target = gl.ARRAY_BUFFER) {
      const b = gl.createBuffer();
      gl.bindBuffer(target, b);
      gl.bufferData(target, data, gl.STATIC_DRAW);
      return b;
    },
    texture(picture) {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const sharp = gl.getExtension("EXT_texture_filter_anisotropic");
      if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      return t;
    },
  };
}

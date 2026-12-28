/* The pictures of the three projects under "Selected work", in a box of 400 x 240. They say what a project does and
   nothing more: no words, no numbers. A stroke is [x1, y1, x2, y2, who], a plate [x, y, width, height, radius, who];
   who: 0 = a person, 1 = software, 2 (plates only) = the passage that was found. */
export function drawing(name) {
  const strokes = [], plates = [];
  const line = (x1, y1, x2, y2, who = 1) => strokes.push([x1, y1, x2, y2, who]);
  const thick = (x, y, w, who = 1, rows = 2) => { for (let k = 0; k < rows; k++) line(x, y + k * 2.6, x + w, y + k * 2.6, who); };
  const curve = (a, b, c, d, who = 1) => {
    let p = a;
    for (let i = 1; i <= 14; i++) {
      const t = i / 14, u = 1 - t;
      const q = [0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]);
      line(p[0], p[1], q[0], q[1], who);
      p = q;
    }
  };
  const frame = (x, y, w, h, r, who = 1, plate = true) => {
    if (plate) plates.push([x, y, w, h, r, who]);
    line(x + r, y, x + w - r, y, who); line(x + w, y + r, x + w, y + h - r, who);
    line(x + w - r, y + h, x + r, y + h, who); line(x, y + h - r, x, y + r, who);
    for (const [cx, cy, from] of [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]])
      for (let i = 0; i < 4; i++) {
        const [a, b] = [from + i * 22.5, from + (i + 1) * 22.5].map((d) => (d * Math.PI) / 180);
        line(cx + Math.cos(a) * r, cy + Math.sin(a) * r, cx + Math.cos(b) * r, cy + Math.sin(b) * r, who);
      }
  };
  if (name === "visit") { // what was said, and the three documents it becomes
    for (let i = 0; i < 24; i++) {
      const h = 7 + 62 * Math.abs(Math.sin(i * 0.92 + 0.4) * Math.sin(i * 0.29 + 0.35));
      line(8 + i * 6.2, 120 - h, 8 + i * 6.2, 120 + h, 0);
    }
    line(158, 120, 178, 120);
    line(172, 114, 178, 120); line(172, 126, 178, 120);
    [[188, 30], [262, 66], [336, 102]].forEach(([x, y], n) => {
      frame(x, y, 62, 92, 5);
      thick(x + 9, y + 12, [30, 22, 38][n]);
      const rows = [[44, 38, 44, 26, 40], [44, 44, 40, 44, 24], [20, 20, 20, 20]][n];
      rows.forEach((w, i) => {
        const yy = y + 27 + i * (n === 2 ? 10.5 : 8.5);
        if (n === 2) { thick(x + 9, yy - 1, 4); line(x + 18, yy, x + 18 + w + 14, yy); } else line(x + 9, yy, x + 9 + w, yy);
      });
      // the dentist's mark
      line(x + 40, y + 78, x + 44, y + 83, 0); line(x + 44, y + 83, x + 53, y + 72, 0);
      line(x + 40, y + 80, x + 44, y + 85, 0); line(x + 44, y + 85, x + 53, y + 74, 0);
    });
  } else if (name === "search") { // a question, its answer, and the passage behind it
    frame(6, 26, 150, 50, 14, 0);
    line(24, 44, 132, 44, 0); line(24, 57, 96, 57, 0);
    frame(30, 104, 156, 100, 14);
    [120, 104, 116, 70].forEach((w, i) => line(48, 126 + i * 14, 48 + w, 126 + i * 14));
    thick(126, 166.5, 14, 1, 3);
    line(262, 14, 390, 14); line(390, 14, 390, 186); line(382, 186, 390, 186);
    line(254, 24, 382, 24); line(382, 24, 382, 196); line(374, 196, 382, 196); line(262, 14, 262, 24); line(254, 24, 254, 34);
    frame(246, 34, 128, 176, 5);
    thick(260, 50, 58);
    [100, 92, 100].forEach((w, i) => line(260, 68 + i * 11, 260 + w, 68 + i * 11));
    plates.push([254, 106, 112, 34, 4, 2]);
    [100, 100, 74].forEach((w, i) => thick(260, 112 + i * 10, w));
    [100, 88, 100, 60].forEach((w, i) => line(260, 154 + i * 12, 260 + w, 154 + i * 12));
    curve([143, 169], [205, 172], [200, 122], [252, 122]);
  } else { // a website, with a client filling in what they need
    frame(6, 14, 388, 206, 12);
    line(6, 42, 394, 42);
    for (const x of [22, 34, 46]) for (let i = 0; i < 6; i++) { const [a, b] = [i, i + 1].map((k) => (k * Math.PI) / 3); line(x + Math.cos(a) * 3, 28 + Math.sin(a) * 3, x + Math.cos(b) * 3, 28 + Math.sin(b) * 3); }
    for (const x of [276, 312, 348]) line(x, 28, x + 24, 28);
    thick(32, 74, 142, 1, 3); thick(32, 92, 104, 1, 3);
    [148, 138, 146, 90].forEach((w, i) => line(32, 118 + i * 12, 32 + w, 118 + i * 12));
    for (const x of [32, 84, 136]) frame(x, 174, 42, 26, 4);
    frame(226, 60, 146, 142, 9);
    [82, 94, 58].forEach((w, i) => { frame(240, 74 + i * 31, 118, 21, 5, 1, false); thick(249, 83 + i * 31, w, 0); });
    for (let k = 0; k < 6; k++) line(242, 172 + k * 3, 302, 172 + k * 3);
  }
  return { strokes, plates };
}

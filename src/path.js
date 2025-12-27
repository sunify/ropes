export function cubicBezier(p0, p1, p2, p3, t) {
  const mt = 1 - t;
  const mt2 = mt * mt;
  const t2 = t * t;

  return {
    x:
      p0.x * mt2 * mt + 3 * p1.x * mt2 * t + 3 * p2.x * mt * t2 + p3.x * t2 * t,
    y:
      p0.y * mt2 * mt + 3 * p1.y * mt2 * t + 3 * p2.y * mt * t2 + p3.y * t2 * t,
  };
}

export function cubicBezierTangent(p0, p1, p2, p3, t) {
  const mt = 1 - t;

  let x =
    3 * mt * mt * (p1.x - p0.x) +
    6 * mt * t * (p2.x - p1.x) +
    3 * t * t * (p3.x - p2.x);

  let y =
    3 * mt * mt * (p1.y - p0.y) +
    6 * mt * t * (p2.y - p1.y) +
    3 * t * t * (p3.y - p2.y);

  const len = Math.hypot(x, y) || 1;
  return { x: x / len, y: y / len };
}

// ===== build =====

export function buildBezierPath(path, { steps = 50 } = {}) {
  let cursor = { x: 0, y: 0 };
  const segments = [];
  let totalLength = 0;

  for (const cmd of path) {
    if (cmd[0] === 'M') {
      cursor = { x: cmd[1], y: cmd[2] };
      continue;
    }

    if (cmd[0] === 'C') {
      const seg = {
        p0: cursor,
        p1: { x: cmd[1], y: cmd[2] },
        p2: { x: cmd[3], y: cmd[4] },
        p3: { x: cmd[5], y: cmd[6] },
        samples: [],
        length: 0,
      };

      let prev = seg.p0;
      let acc = 0;

      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        const p = cubicBezier(seg.p0, seg.p1, seg.p2, seg.p3, t);
        acc += Math.hypot(p.x - prev.x, p.y - prev.y);
        seg.samples.push({ t, len: acc });
        prev = p;
      }

      seg.length = acc;
      totalLength += acc;
      segments.push(seg);
      cursor = seg.p3;
    }
  }

  return { segments, totalLength };
}

// ===== sample =====

export function getPointAtDistance(pathData, d) {
  const { segments, totalLength } = pathData;
  d = Math.max(0, Math.min(d, totalLength));

  let acc = 0;
  for (const seg of segments) {
    if (acc + seg.length >= d) {
      const local = d - acc;
      const s = seg.samples;

      let i = s.findIndex((v) => v.len >= local);
      if (i === -1) i = s.length - 1;

      const a = s[i - 1] || { t: 0, len: 0 };
      const b = s[i];

      const k = (local - a.len) / (b.len - a.len || 1);
      const t = a.t + (b.t - a.t) * k;

      return {
        point: cubicBezier(seg.p0, seg.p1, seg.p2, seg.p3, t),
        tangent: cubicBezierTangent(seg.p0, seg.p1, seg.p2, seg.p3, t),
        t,
      };
    }
    acc += seg.length;
  }
}

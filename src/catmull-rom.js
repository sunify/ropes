function distance(p1, p2) {
  return Math.hypot(p2.x - p1.x, p2.y - p1.y);
}

// адаптация https://gist.github.com/nicholaswmin/c2661eb11cad5671d816
// поменял формат ответа
// и взял более оптимальную функцию расстояния
export const toCatmullRom = (points, alpha = 0.5) => {
  const result = [];
  if (!Array.isArray(points))
    throw TypeError(`'points' should be an Array. Got: ${typeof points}`);

  if (![0.5, 1].includes(alpha))
    throw RangeError(`'alpha' should be: 1 or 0.5. Got: ${alpha}`);

  let p0, p1, p2, p3, bp1, bp2, d1, d2, d3, A, B, N, M;
  let d3powA, d2powA, d3pow2A, d2pow2A, d1pow2A, d1powA;

  result.push(['M', Math.round(points.at(0).x), Math.round(points.at(0).y)]);

  for (let i = 0; i < points.length - 1; i++) {
    p0 = i == 0 ? points[0] : points[i - 1];
    p1 = points[i];
    p2 = points[i + 1];
    p3 = i + 2 < points.length ? points[i + 2] : p2;

    d1 = distance(p0, p1);
    d2 = distance(p1, p2);
    d3 = distance(p2, p3);

    // Catmull-Rom to Cubic Bezier conversion matrix

    // A = 2d1^2a + 3d1^a * d2^a + d3^2a
    // B = 2d3^2a + 3d3^a * d2^a + d2^2a

    // [   0             1            0          0          ]
    // [   -d2^2a /N     A/N          d1^2a /N   0          ]
    // [   0             d3^2a /M     B/M        -d2^2a /M  ]
    // [   0             0            1          0          ]

    d3powA = Math.pow(d3, alpha);
    d3pow2A = Math.pow(d3, 2 * alpha);
    d2powA = Math.pow(d2, alpha);
    d2pow2A = Math.pow(d2, 2 * alpha);
    d1powA = Math.pow(d1, alpha);
    d1pow2A = Math.pow(d1, 2 * alpha);

    A = 2 * d1pow2A + 3 * d1powA * d2powA + d2pow2A;
    B = 2 * d3pow2A + 3 * d3powA * d2powA + d2pow2A;
    N = 3 * d1powA * (d1powA + d2powA);

    if (N > 0) N = 1 / N;

    M = 3 * d3powA * (d3powA + d2powA);

    if (M > 0) M = 1 / M;

    bp1 = {
      x: (-d2pow2A * p0.x + A * p1.x + d1pow2A * p2.x) * N,
      y: (-d2pow2A * p0.y + A * p1.y + d1pow2A * p2.y) * N,
    };

    bp2 = {
      x: (d3pow2A * p1.x + B * p2.x - d2pow2A * p3.x) * M,
      y: (d3pow2A * p1.y + B * p2.y - d2pow2A * p3.y) * M,
    };

    if (bp1.x == 0 && bp1.y == 0) bp1 = p1;

    if (bp2.x == 0 && bp2.y == 0) bp2 = p2;

    result.push(['C', bp1.x, bp1.y, bp2.x, bp2.y, p2.x, p2.y]);
  }

  return result;
};

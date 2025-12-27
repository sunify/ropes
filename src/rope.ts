import { toCatmullRom } from './catmull-rom';

function distance(p1, p2) {
  return Math.hypot(p2.x - p1.x, p2.y - p1.y);
}

export class Rope {
  public points: Array<Point>;
  public segments: Array<Segment>;

  public gravity: number;
  public friction: number;

  constructor(coords, { gravity = 0.9, friction = 0.999 } = {}) {
    this.gravity = gravity;
    this.friction = friction;

    if (coords.length < 2) {
      throw new Error('Min 2 points required');
    }

    this.points = coords.map(({ x, y, pinned }) => {
      const p = new Point(x, y);
      if (pinned) {
        p.pin();
      }
      return p;
    });
    this.segments = [];
    for (let i = 1; i < this.points.length; i += 1) {
      this.segments.push(new Segment(this.points[i - 1], this.points[i]));
    }
  }

  public get root() {
    return this.points[0];
  }

  public get tail() {
    return this.points[this.points.length - 1];
  }

  public get tailAngle() {
    const prevTail = this.points[this.points.length - 2];
    return (
      Math.atan2(prevTail.y - this.tail.y, prevTail.x - this.tail.x) +
      Math.PI / 2
    );
  }

  // сглаженная версия
  public get catmullRom() {
    const segemnts = this.points.reduce((result, point, i) => {
      if (i === 0) {
        result.push([point]);
      } else if (point.pinned) {
        result[result.length - 1].push(point);
        result.push([point]);
      } else {
        result[result.length - 1].push(point);
      }
      return result;
    }, []);

    return segemnts
      .filter((segment) => segment.length > 1)
      .map((segment) => toCatmullRom(segment))
      .flat();
  }

  private updatePoints() {
    this.points.forEach((point) => {
      if (point.pinned) {
        return;
      }
      const vx = (point.x - point.prevX) * this.friction;
      const vy = (point.y - point.prevY) * this.friction;
      point.prevX = point.x;
      point.prevY = point.y;
      point.x += vx;
      point.y += vy + this.gravity;
    });
  }

  private updateSegments() {
    this.segments.forEach((segment) => {
      segment.update();
    });
  }

  public update(iterations = 1) {
    this.updatePoints();
    for (let i = 0; i < iterations; i += 1) {
      this.updateSegments();
    }
  }
}

export class Point {
  public x: number;
  public y: number;
  public prevX: number;
  public prevY: number;
  public pinned: boolean;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
    this.prevX = x;
    this.prevY = y;
    this.pinned = false;
  }

  public pin() {
    this.pinned = true;
  }

  public unpin() {
    this.pinned = false;
  }

  public push(x = 0, y = 0) {
    this.prevX -= x;
    this.prevY -= y;
  }
}

class Segment {
  public p1: Point;
  public p2: Point;
  public length: number;

  constructor(p1: Point, p2: Point) {
    this.p1 = p1;
    this.p2 = p2;
    this.length = distance(p1, p2);
  }

  public get dx() {
    return this.p2.x - this.p1.x;
  }

  public get dy() {
    return this.p2.y - this.p1.y;
  }

  public update() {
    const { p1, p2 } = this;

    const dist = distance(p1, p2);
    const percent = (this.length - dist) / this.length / 2;
    const offsetX = this.dx * percent;
    const offsetY = this.dy * percent;

    if (!p1.pinned) {
      p1.x -= offsetX;
      p1.y -= offsetY;
    }
    if (!p2.pinned) {
      p2.x += offsetX;
      p2.y += offsetY;
    }
  }
}

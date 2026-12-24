import { rgba, type RGB } from "./math";

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  color: RGB;
  size: number;
}

export class Sparks {
  private particles: SparkParticle[] = [];

  get active(): boolean {
    return this.particles.length > 0;
  }

  add(
    x: number,
    y: number,
    count: number,
    colors: readonly RGB[],
    options: {
      angle?: number;
      spread?: number;
      speed?: readonly [number, number];
      life?: readonly [number, number];
    } = {},
  ): void {
    const baseAngle = options.angle ?? 0;
    const spread = options.spread ?? Math.PI * 2;
    const [minSpeed, maxSpeed] = options.speed ?? [50, 180];
    const [minLife, maxLife] = options.life ?? [0.35, 0.85];

    for (let i = 0; i < count; i++) {
      const a = baseAngle + (Math.random() - 0.5) * spread;
      const spd = minSpeed + Math.random() * (maxSpeed - minSpeed);
      const life = minLife + Math.random() * (maxLife - minLife);
      const color = colors[i % colors.length] ?? [13, 153, 255];
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        age: 0,
        life,
        color,
        size: 1.2 + Math.random() * 1.1,
      });
    }
  }

  step(context: CanvasRenderingContext2D, dt: number): void {
    let write = 0;
    const drag = Math.pow(0.18, dt);

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.age += dt;
      if (p.age >= p.life) continue;

      const px = p.x;
      const py = p.y;
      p.vx *= drag;
      p.vy *= drag;
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      const t = 1 - p.age / p.life;
      context.strokeStyle = rgba(p.color, t * t * 0.9);
      context.lineWidth = p.size;
      context.lineCap = "round";
      context.beginPath();
      context.moveTo(px, py);
      context.lineTo(p.x, p.y);
      context.stroke();

      this.particles[write++] = p;
    }
    this.particles.length = write;
  }
}

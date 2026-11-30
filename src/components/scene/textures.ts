import * as THREE from "three";

/** Draw onto an offscreen canvas and wrap it as a texture. */
export function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number]) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repeat);
  }
  return t;
}

// Small deterministic PRNG so textures look the same on every load.
export function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/** Procedural wood grain: base tone + wavy darker grain lines + a few knots. */
export function woodTexture(base: string, grain: string, seed = 7, planks = 1) {
  const r = rng(seed);
  return canvasTexture(1024, 512, (g) => {
    g.fillStyle = base;
    g.fillRect(0, 0, 1024, 512);
    const plankH = 512 / planks;
    for (let p = 0; p < planks; p++) {
      const y0 = p * plankH;
      // slight tone shift per plank
      g.fillStyle = `rgba(0,0,0,${r() * 0.08})`;
      g.fillRect(0, y0, 1024, plankH);
      for (let i = 0; i < plankH / 3; i++) {
        const y = y0 + r() * plankH;
        const amp = 2 + r() * 6;
        const freq = 0.004 + r() * 0.01;
        const phase = r() * 10;
        g.strokeStyle = grain;
        g.globalAlpha = 0.06 + r() * 0.16;
        g.lineWidth = 0.6 + r() * 1.8;
        g.beginPath();
        for (let x = 0; x <= 1024; x += 8) {
          const yy = y + Math.sin(x * freq + phase) * amp;
          x === 0 ? g.moveTo(x, yy) : g.lineTo(x, yy);
        }
        g.stroke();
      }
      g.globalAlpha = 1;
      if (planks > 1) {
        g.fillStyle = "rgba(0,0,0,0.35)";
        g.fillRect(0, y0, 1024, 2);
        // staggered plank ends
        const cut = r() * 1024;
        g.fillRect(cut, y0, 2, plankH);
      }
    }
    for (let k = 0; k < 3; k++) {
      const x = r() * 1024;
      const y = r() * 512;
      const grad = g.createRadialGradient(x, y, 1, x, y, 14);
      grad.addColorStop(0, grain);
      grad.addColorStop(1, "transparent");
      g.globalAlpha = 0.5;
      g.fillStyle = grad;
      g.beginPath();
      g.ellipse(x, y, 26, 9, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
  });
}

/** Lightly speckled plaster for walls. */
export function plasterTexture(base: string, seed = 3) {
  const r = rng(seed);
  return canvasTexture(
    512,
    512,
    (g) => {
      g.fillStyle = base;
      g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 9000; i++) {
        g.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)";
        g.fillRect(r() * 512, r() * 512, 1 + r() * 2, 1 + r() * 2);
      }
    },
    [4, 2],
  );
}

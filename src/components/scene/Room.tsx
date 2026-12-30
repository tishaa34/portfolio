import { RoundedBox } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";
import { canvasTexture, plasterTexture, rng, woodTexture } from "./textures";

type Dark = { dark: boolean };

export const WALL_Z = -1.3;
export const FLOOR_Y = -1.75;
// window opening in the back wall
const WIN = { x0: -1.35, x1: 1.95, y0: 1.05, y1: 2.65 };

/* =========================== Sky outside the window =========================== */

function skyTexture(dark: boolean) {
  const r = rng(5);
  return canvasTexture(1024, 512, (g) => {
    const grad = g.createLinearGradient(0, 0, 0, 512);
    if (dark) {
      grad.addColorStop(0, "#050816");
      grad.addColorStop(1, "#1b2547");
    } else {
      grad.addColorStop(0, "#7cc3f0");
      grad.addColorStop(1, "#d9f0ff");
    }
    g.fillStyle = grad;
    g.fillRect(0, 0, 1024, 512);
    if (dark) {
      for (let i = 0; i < 260; i++) {
        g.fillStyle = `rgba(255,255,255,${0.3 + r() * 0.7})`;
        const s = r() * 1.8 + 0.4;
        g.fillRect(r() * 1024, r() * 380, s, s);
      }
      const mg = g.createRadialGradient(760, 120, 10, 760, 120, 90);
      mg.addColorStop(0, "rgba(255,250,230,0.6)");
      mg.addColorStop(1, "transparent");
      g.fillStyle = mg;
      g.fillRect(600, 0, 320, 260);
      g.fillStyle = "#fffbe8";
      g.beginPath();
      g.arc(760, 120, 34, 0, Math.PI * 2);
      g.fill();
    } else {
      for (let i = 0; i < 6; i++) {
        g.fillStyle = "rgba(255,255,255,0.75)";
        const cx = r() * 1024;
        const cy = 60 + r() * 140;
        for (let j = 0; j < 6; j++) {
          g.beginPath();
          g.ellipse(cx + j * 22 - 50, cy + Math.sin(j) * 8, 40, 18, 0, 0, Math.PI * 2);
          g.fill();
        }
      }
    }
    // distant tree line + rooftops
    for (let layer = 0; layer < 2; layer++) {
      g.fillStyle = dark ? (layer ? "#0a0f1f" : "#111a33") : layer ? "#3f7d4a" : "#6ea36b";
      g.beginPath();
      g.moveTo(0, 512);
      for (let x = 0; x <= 1024; x += 12) {
        const y = 330 + layer * 50 + Math.sin(x * 0.02 + layer * 3) * 18 + Math.sin(x * 0.07) * 10 + r() * 8;
        g.lineTo(x, y);
      }
      g.lineTo(1024, 512);
      g.fill();
    }
    if (dark) {
      // a few lit windows in the distance
      for (let i = 0; i < 18; i++) {
        g.fillStyle = "rgba(255,200,120,0.85)";
        g.fillRect(r() * 1024, 420 + r() * 70, 4, 5);
      }
    }
  });
}

function Outside({ dark }: Dark) {
  const tex = useMemo(() => skyTexture(dark), [dark]);
  return (
    <mesh position={[0.3, 1.9, WALL_Z - 3]}>
      <planeGeometry args={[11, 5.5]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  );
}

/* =========================== Walls, floor, window =========================== */

function Walls({ dark }: Dark) {
  const plaster = useMemo(() => plasterTexture(dark ? "#2a2d35" : "#d9d4cc"), [dark]);
  const mat = <meshStandardMaterial map={plaster} roughness={0.95} />;
  const T = 0.14;
  const pieces: [number, number, number, number][] = [
    // [cx, cy, w, h]
    [(WIN.x0 - 7) / 2, 1.4, WIN.x0 + 7, 6.4],
    [(WIN.x1 + 7) / 2, 1.4, 7 - WIN.x1, 6.4],
    [(WIN.x0 + WIN.x1) / 2, (WIN.y1 + 4.6) / 2, WIN.x1 - WIN.x0, 4.6 - WIN.y1],
    [(WIN.x0 + WIN.x1) / 2, (WIN.y0 + FLOOR_Y) / 2, WIN.x1 - WIN.x0, WIN.y0 - FLOOR_Y],
  ];
  return (
    <group>
      {pieces.map(([x, y, w, h], i) => (
        <mesh key={i} position={[x, y, WALL_Z - T / 2]} castShadow receiveShadow>
          <boxGeometry args={[w, h, T]} />
          {mat}
        </mesh>
      ))}
      {/* side wall on the left */}
      <mesh position={[-4.2, 1.4, 1.5]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[6, 6.4]} />
        {mat}
      </mesh>
      {/* skirting board */}
      <mesh position={[0, FLOOR_Y + 0.06, WALL_Z + 0.01]}>
        <boxGeometry args={[14, 0.12, 0.03]} />
        <meshStandardMaterial color={dark ? "#1c1e24" : "#f5f5f4"} />
      </mesh>
    </group>
  );
}

function Floor({ dark }: Dark) {
  const wood = useMemo(() => {
    const t = woodTexture(dark ? "#3b2a1e" : "#b58a62", dark ? "#1d130c" : "#6b4527", 21, 6);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 3);
    return t;
  }, [dark]);
  return (
    <mesh position={[0, FLOOR_Y, 1.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[14, 7]} />
      <meshStandardMaterial map={wood} roughness={0.6} />
    </mesh>
  );
}

function Window({ dark }: Dark) {
  const frame = <meshStandardMaterial color={dark ? "#3a2a1f" : "#5b3d28"} roughness={0.6} />;
  const w = WIN.x1 - WIN.x0;
  const h = WIN.y1 - WIN.y0;
  const cx = (WIN.x0 + WIN.x1) / 2;
  const cy = (WIN.y0 + WIN.y1) / 2;
  const slats = Math.round(w / 0.17);
  return (
    <group position={[cx, cy, WALL_Z]}>
      {/* frame */}
      {[-1, 1].map((s) => (
        <mesh key={`h${s}`} position={[0, (s * h) / 2, -0.07]} castShadow>
          <boxGeometry args={[w + 0.1, 0.07, 0.16]} />
          {frame}
        </mesh>
      ))}
      {[-1, -1 / 3, 1 / 3, 1].map((s) => (
        <mesh key={`v${s}`} position={[(s * w) / 2, 0, -0.07]} castShadow>
          <boxGeometry args={[0.07, h, 0.16]} />
          {frame}
        </mesh>
      ))}
      {/* sill */}
      <mesh position={[0, -h / 2 - 0.05, 0.06]} castShadow receiveShadow>
        <boxGeometry args={[w + 0.3, 0.05, 0.26]} />
        <meshStandardMaterial color={dark ? "#d6d3d1" : "#fafaf9"} roughness={0.5} />
      </mesh>
      {/* glass */}
      <mesh position={[0, 0, -0.09]}>
        <planeGeometry args={[w, h]} />
        <meshPhysicalMaterial transparent opacity={0.08} roughness={0} metalness={0} color="#ffffff" />
      </mesh>
      {/* vertical blinds — these cast the striped shadows */}
      {Array.from({ length: slats }).map((_, i) => (
        <mesh key={i} position={[-w / 2 + 0.09 + i * (w / slats), -0.02, 0.05]} rotation={[0, 1.05, 0]} castShadow>
          <boxGeometry args={[0.13, h - 0.04, 0.004]} />
          <meshStandardMaterial color={dark ? "#9ca3af" : "#fbfbfa"} roughness={0.7} />
        </mesh>
      ))}
      <mesh position={[0, h / 2 - 0.01, 0.05]}>
        <boxGeometry args={[w + 0.06, 0.04, 0.06]} />
        <meshStandardMaterial color={dark ? "#9ca3af" : "#f5f5f4"} />
      </mesh>
    </group>
  );
}

/* =========================== Whiteboard =========================== */

function whiteboardTexture() {
  return canvasTexture(1024, 680, (g) => {
    g.fillStyle = "#fbfbf9";
    g.fillRect(0, 0, 1024, 680);
    g.lineWidth = 5;
    g.lineCap = "round";
    g.font = "bold 44px 'Comic Sans MS', 'Segoe Print', cursive";
    const box = (x: number, y: number, w: number, label: string, col: string) => {
      g.strokeStyle = col;
      g.strokeRect(x, y, w, 80);
      g.fillStyle = col;
      g.textAlign = "center";
      g.fillText(label, x + w / 2, y + 54);
    };
    const arrow = (x1: number, y1: number, x2: number, y2: number, col: string) => {
      g.strokeStyle = col;
      g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
      const a = Math.atan2(y2 - y1, x2 - x1);
      g.beginPath();
      g.moveTo(x2, y2); g.lineTo(x2 - 22 * Math.cos(a - 0.4), y2 - 22 * Math.sin(a - 0.4));
      g.moveTo(x2, y2); g.lineTo(x2 - 22 * Math.cos(a + 0.4), y2 - 22 * Math.sin(a + 0.4));
      g.stroke();
    };
    box(60, 90, 220, "LMS", "#2563eb");
    box(400, 90, 260, "Keycloak", "#ea580c");
    box(760, 90, 220, "Blockzie", "#16a34a");
    arrow(285, 130, 392, 130, "#334155");
    arrow(755, 130, 668, 130, "#334155");
    g.fillStyle = "#334155";
    g.textAlign = "left";
    g.font = "34px 'Comic Sans MS', 'Segoe Print', cursive";
    g.fillText("one login ✓", 440, 230);
    g.strokeStyle = "#dc2626";
    g.beginPath(); g.ellipse(530, 220, 120, 40, -0.05, 0, Math.PI * 2); g.stroke();
    g.font = "bold 40px 'Comic Sans MS', 'Segoe Print', cursive";
    g.fillStyle = "#0f172a";
    g.fillText("Release checklist", 60, 350);
    g.font = "34px 'Comic Sans MS', 'Segoe Print', cursive";
    ["☑ pytest green", "☑ UAT sign-off", "☑ pg_dump → S3", "☐ ship it 🚀"].forEach((t, i) => g.fillText(t, 80, 410 + i * 56));
    g.fillStyle = "#ea580c";
    g.font = "bold 46px 'Comic Sans MS', 'Segoe Print', cursive";
    g.fillText("26k+ students", 640, 470);
    g.strokeStyle = "#ea580c";
    g.beginPath(); g.moveTo(640, 490); g.lineTo(955, 490); g.stroke();
  });
}

function Whiteboard({ position }: { position: [number, number, number] }) {
  const tex = useMemo(whiteboardTexture, []);
  const markers = ["#2563eb", "#ea580c", "#16a34a", "#0f172a"];
  return (
    <group position={position}>
      <RoundedBox args={[1.62, 1.1, 0.04]} radius={0.015} castShadow>
        <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.3} />
      </RoundedBox>
      <mesh position={[0, 0, 0.021]}>
        <planeGeometry args={[1.54, 1.02]} />
        <meshStandardMaterial map={tex} roughness={0.25} />
      </mesh>
      <mesh position={[0, -0.6, 0.05]} castShadow>
        <boxGeometry args={[1.2, 0.025, 0.09]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.7} roughness={0.3} />
      </mesh>
      {markers.map((c, i) => (
        <group key={c} position={[-0.35 + i * 0.16, -0.57, 0.06]} rotation={[0, 0, Math.PI / 2]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.014, 0.014, 0.13, 12]} />
            <meshStandardMaterial color="#f8fafc" />
          </mesh>
          <mesh position={[0, 0.07, 0]}>
            <cylinderGeometry args={[0.015, 0.015, 0.035, 12]} />
            <meshStandardMaterial color={c} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* =========================== Bookshelf =========================== */

const BOOKS: [string, string, number][] = [
  ["System Design", "#1e3a8a", 0.3],
  ["Clean Code", "#b45309", 0.27],
  ["AWS SAA", "#f59e0b", 0.29],
  ["PostgreSQL", "#0369a1", 0.31],
  ["Keycloak", "#475569", 0.26],
  ["NestJS", "#be123c", 0.28],
  ["DevOps", "#15803d", 0.3],
  ["Python", "#1d4ed8", 0.27],
];

function spine(title: string, color: string) {
  return canvasTexture(64, 256, (g) => {
    g.fillStyle = color;
    g.fillRect(0, 0, 64, 256);
    g.fillStyle = "rgba(255,255,255,0.25)";
    g.fillRect(0, 22, 64, 3);
    g.fillRect(0, 230, 64, 3);
    g.save();
    g.translate(38, 128);
    g.rotate(-Math.PI / 2);
    g.fillStyle = "#fff";
    g.font = "600 22px sans-serif";
    g.textAlign = "center";
    g.fillText(title, 0, 0);
    g.restore();
  });
}

function Book({ x, title, color, h, lean = 0 }: { x: number; title: string; color: string; h: number; lean?: number }) {
  const tex = useMemo(() => spine(title, color), [title, color]);
  const w = 0.06;
  const mats = useMemo(() => {
    const cover = new THREE.MeshStandardMaterial({ color, roughness: 0.7 });
    const pages = new THREE.MeshStandardMaterial({ color: "#f5f0e6", roughness: 0.9 });
    const sp = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 });
    // +x, -x, +y, -y, +z (spine, facing room), -z
    return [cover, cover, pages, pages, sp, pages];
  }, [tex, color]);
  return (
    <mesh position={[x, h / 2, 0]} rotation={[0, 0, lean]} material={mats} castShadow>
      <boxGeometry args={[w, h, 0.2]} />
    </mesh>
  );
}

function Plant({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const leaves = useMemo(() => {
    const r = rng(9);
    return Array.from({ length: 14 }).map(() => ({ a: r() * Math.PI * 2, t: 0.4 + r() * 0.8, l: 0.12 + r() * 0.12 }));
  }, []);
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.07, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.06, 0.14, 24]} />
        <meshStandardMaterial color="#e7d8c4" roughness={0.9} />
      </mesh>
      {leaves.map((lf, i) => (
        <mesh key={i} position={[Math.cos(lf.a) * 0.04, 0.14 + lf.l / 2, Math.sin(lf.a) * 0.04]} rotation={[Math.sin(lf.a) * lf.t, 0, -Math.cos(lf.a) * lf.t]} castShadow>
          <sphereGeometry args={[0.035, 8, 8]} />
          <meshStandardMaterial color={i % 2 ? "#15803d" : "#22c55e"} roughness={0.8} />
        </mesh>
      )).concat(
        leaves.map((lf, i) => (
          <mesh key={`s${i}`} position={[Math.cos(lf.a) * 0.04, 0.14 + lf.l / 2, Math.sin(lf.a) * 0.04]} rotation={[Math.sin(lf.a) * lf.t, 0, -Math.cos(lf.a) * lf.t]} scale={[0.6, lf.l * 8, 0.25]}>
            <sphereGeometry args={[0.03, 8, 8]} />
            <meshStandardMaterial color={i % 3 ? "#16a34a" : "#4ade80"} roughness={0.8} />
          </mesh>
        )),
      )}
    </group>
  );
}

function Bookshelf({ dark, position }: Dark & { position: [number, number, number] }) {
  const shelfWood = useMemo(() => woodTexture(dark ? "#4a3626" : "#a77b52", "#3b2414", 31), [dark]);
  const shelf = (y: number) => (
    <mesh position={[0, y, 0]} castShadow receiveShadow>
      <boxGeometry args={[1.2, 0.04, 0.26]} />
      <meshStandardMaterial map={shelfWood} roughness={0.6} />
    </mesh>
  );
  const kitLabel = useMemo(
    () =>
      canvasTexture(256, 96, (g) => {
        g.fillStyle = "#ea580c"; g.fillRect(0, 0, 256, 96);
        g.fillStyle = "#fff"; g.font = "bold 30px sans-serif"; g.textAlign = "center";
        g.fillText("STEM KIT", 128, 44);
        g.font = "18px sans-serif"; g.fillText("robotics · ages 8+", 128, 74);
      }),
    [],
  );
  let x = -0.52;
  return (
    <group position={position}>
      {shelf(0)}
      {shelf(0.55)}
      <group position={[0, 0.02, 0]}>
        {BOOKS.slice(0, 6).map(([t, c, h], i) => {
          const el = <Book key={t} x={x} title={t} color={c} h={h} lean={i === 5 ? 0.28 : 0} />;
          x += i === 4 ? 0.1 : 0.064;
          return el;
        })}
        {/* bookend */}
        <mesh position={[-0.05, 0.08, 0]} castShadow>
          <boxGeometry args={[0.02, 0.16, 0.14]} />
          <meshStandardMaterial color="#1f2937" metalness={0.6} />
        </mesh>
        <Plant position={[0.36, 0, 0]} scale={1.1} />
      </group>
      <group position={[0, 0.57, 0]}>
        {/* lying stack */}
        {BOOKS.slice(6).map(([t, c], i) => (
          <mesh key={t} position={[-0.3, 0.02 + i * 0.045, 0]} rotation={[0, 0.1 * i, 0]} castShadow>
            <boxGeometry args={[0.28, 0.04, 0.2]} />
            <meshStandardMaterial color={c} roughness={0.7} />
          </mesh>
        ))}
        {/* small STEM kit box */}
        <RoundedBox args={[0.34, 0.16, 0.2]} radius={0.01} position={[0.25, 0.08, 0]} castShadow>
          <meshStandardMaterial color="#ea580c" roughness={0.5} />
        </RoundedBox>
        <mesh position={[0.25, 0.08, 0.101]}>
          <planeGeometry args={[0.28, 0.1]} />
          <meshBasicMaterial map={kitLabel} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

/* =========================== Hackathon frame =========================== */

function HackathonFrame({ position }: { position: [number, number, number] }) {
  const tex = useMemo(
    () =>
      canvasTexture(400, 300, (g) => {
        g.fillStyle = "#fffdf7";
        g.fillRect(0, 0, 400, 300);
        g.strokeStyle = "#d4a017";
        g.lineWidth = 6;
        g.strokeRect(16, 16, 368, 268);
        g.fillStyle = "#714b67";
        g.textAlign = "center";
        g.font = "bold 34px serif";
        g.fillText("Odoo Hackathon", 200, 92);
        g.font = "bold 44px serif";
        g.fillText("2026", 200, 145);
        g.fillStyle = "#334155";
        g.font = "italic 24px serif";
        g.fillText("3rd Runner-up", 200, 198);
        g.font = "18px serif";
        g.fillText("DealFlow360", 200, 238);
      }),
    [],
  );
  return (
    <group position={position}>
      <mesh castShadow>
        <boxGeometry args={[0.6, 0.46, 0.03]} />
        <meshStandardMaterial color="#111827" />
      </mesh>
      <mesh position={[0, 0, 0.016]}>
        <planeGeometry args={[0.52, 0.38]} />
        <meshStandardMaterial map={tex} roughness={0.4} />
      </mesh>
    </group>
  );
}

function TrashCan({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.17, 0.14, 0.4, 32, 1, true]} />
        <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.4} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0.02, 0.34, 0.03]} castShadow>
        <icosahedronGeometry args={[0.06, 0]} />
        <meshStandardMaterial color="#f8fafc" roughness={1} flatShading />
      </mesh>
    </group>
  );
}

/* =========================== Lighting =========================== */

export function Sunlight({ dark, mapSize }: Dark & { mapSize: number }) {
  const target = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(0.2, 0, 0.3);
    return o;
  }, []);
  return (
    <>
      <primitive object={target} />
      <directionalLight
        position={dark ? [-1.5, 5.5, -7] : [1.8, 5.2, -6.5]}
        target={target}
        intensity={dark ? 0.35 : 3.2}
        color={dark ? "#9fb4ff" : "#fff1d6"}
        castShadow
        shadow-mapSize={[mapSize, mapSize]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={3}
        shadow-camera-bottom={-3}
        shadow-camera-near={1}
        shadow-camera-far={16}
      />
      {/* soft fill so the room isn't pitch black away from the window */}
      <hemisphereLight args={[dark ? "#334155" : "#ffffff", dark ? "#0b0d12" : "#d6c2a8", dark ? 0.15 : 0.45]} />
    </>
  );
}

export function Room({ dark }: Dark) {
  return (
    <group>
      <Outside dark={dark} />
      <Walls dark={dark} />
      <Window dark={dark} />
      <Floor dark={dark} />
      <Whiteboard position={[-2.5, 1.55, WALL_Z + 0.03]} />
      <HackathonFrame position={[2.85, 2.05, WALL_Z + 0.02]} />
      <Bookshelf dark={dark} position={[3.0, 0.75, WALL_Z + 0.14]} />
      <TrashCan position={[-2.75, FLOOR_Y, 0.4]} />
    </group>
  );
}

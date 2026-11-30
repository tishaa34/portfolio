import { Html, RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { profile } from "../../data";
import { canvasTexture, woodTexture } from "./textures";

type Dark = { dark: boolean };

/* =========================== Desk =========================== */

export function DeskTop({ dark }: Dark) {
  const wood = useMemo(() => woodTexture(dark ? "#5a3f2b" : "#9a6a43", dark ? "#2b1b10" : "#4a2e18", 11), [dark]);
  const legMat = <meshStandardMaterial color="#1f2937" metalness={0.7} roughness={0.35} />;
  return (
    <group>
      <mesh position={[0, -0.045, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.8, 0.09, 1.9]} />
        <meshStandardMaterial map={wood} roughness={0.55} />
      </mesh>
      {/* metal frame + legs */}
      <mesh position={[0, -0.13, -0.2]} castShadow>
        <boxGeometry args={[4.5, 0.08, 1.3]} />
        <meshStandardMaterial color="#111827" metalness={0.6} roughness={0.4} />
      </mesh>
      {[-2.2, 2.2].map((x) =>
        [-0.75, 0.55].map((z) => (
          <mesh key={`${x}${z}`} position={[x, -0.95, z]} castShadow>
            <boxGeometry args={[0.07, 1.6, 0.07]} />
            {legMat}
          </mesh>
        )),
      )}
    </group>
  );
}

/* =========================== Monitors =========================== */

function Stand({ h }: { h: number }) {
  return (
    <group>
      <mesh position={[0, -h / 2 - 0.22, -0.06]} castShadow>
        <boxGeometry args={[0.07, 0.48, 0.04]} />
        <meshStandardMaterial color="#2a2f3a" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, -h / 2 - 0.455, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.24, 0.27, 0.02, 40]} />
        <meshStandardMaterial color="#2a2f3a" metalness={0.7} roughness={0.3} />
      </mesh>
    </group>
  );
}

function Bezel({ w, h }: { w: number; h: number }) {
  return (
    <RoundedBox args={[w + 0.07, h + 0.07, 0.05]} radius={0.018} castShadow>
      <meshStandardMaterial color="#111318" roughness={0.45} />
    </RoundedBox>
  );
}

export function MainMonitor({ dark, exploring, position }: Dark & { exploring: boolean; position: [number, number, number] }) {
  const w = 1.72;
  const h = w * 0.6;
  const PX_W = 600; // card is laid out at this CSS width…
  return (
    <group position={position}>
      <Bezel w={w} h={h} />
      <mesh position={[0, 0, 0.026]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial color={dark ? "#15171c" : "#f6f6f4"} toneMapped={false} />
      </mesh>
      {/* …and scaled so 600px spans the screen width */}
      <Html transform position={[0, 0, 0.028]} distanceFactor={(400 * w) / PX_W} zIndexRange={[5, 0]} pointerEvents="none">
        <div className={`screen-card ${dark ? "dark" : ""}`} style={{ width: PX_W, height: PX_W * 0.6 }}>
          <div className="screen-id">
            <div className="screen-avatar">
              {profile.photo ? <img src={profile.photo} alt={profile.name} /> : <span>TD</span>}
            </div>
            <div>
              <div className="screen-name">{profile.name}</div>
              <div className="screen-role">{profile.role}</div>
              <div className="screen-links">
                <a href={profile.github} target="_blank" rel="noreferrer">GitHub</a>
                {profile.resume && <a href={profile.resume} target="_blank" rel="noreferrer">Resume</a>}
                {profile.linkedin && <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>}
              </div>
            </div>
          </div>
          <div className={`screen-controls ${exploring ? "on" : ""}`}>
            <div className="screen-controls-title">Controls</div>
            <div className="screen-controls-row">
              <span><MouseIcon btn="left" /> Rotate</span>
              <span><MouseIcon btn="wheel" /> Zoom</span>
              <span><MouseIcon btn="right" /> Pan</span>
            </div>
          </div>
        </div>
      </Html>
      <Stand h={h} />
    </group>
  );
}

function MouseIcon({ btn }: { btn: "left" | "right" | "wheel" }) {
  return (
    <svg viewBox="0 0 16 22" width="13" height="18" aria-hidden>
      <rect x="1" y="1" width="14" height="20" rx="7" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 1v8M1 9h14" stroke="currentColor" strokeWidth="1.2" />
      {btn === "left" && <path d="M8 1.6A6.4 6.4 0 0 0 1.6 8.2V9H8Z" fill="currentColor" />}
      {btn === "right" && <path d="M8 1.6A6.4 6.4 0 0 1 14.4 8.2V9H8Z" fill="currentColor" />}
      {btn === "wheel" && <rect x="6.6" y="3.5" width="2.8" height="4.5" rx="1.4" fill="currentColor" />}
    </svg>
  );
}

function codeTexture() {
  return canvasTexture(768, 460, (g) => {
    g.fillStyle = "#0d1117";
    g.fillRect(0, 0, 768, 460);
    // editor chrome: sidebar + tab bar
    g.fillStyle = "#161b22";
    g.fillRect(0, 0, 150, 460);
    g.fillRect(150, 0, 618, 30);
    g.fillStyle = "#0d1117";
    g.fillRect(160, 4, 190, 26);
    g.font = "14px monospace";
    g.fillStyle = "#e6edf3";
    g.fillText("keycloak-migration.ts", 172, 22);
    g.fillStyle = "#7d8590";
    ["▾ lms-backend", "  ▸ prisma", "  ▾ src", "    auth.service.ts", "    keycloak-migration.ts", "    insights.module.ts", "  docker-compose.yml", "  package.json"].forEach((t, i) => {
      g.fillStyle = i === 4 ? "#f97316" : "#7d8590";
      g.fillText(t, 10, 56 + i * 22);
    });
    const lines: [string, string][] = [
      ["#ff7b72", "import { KeycloakAdmin } from './keycloak';"],
      ["#7d8590", ""],
      ["#d2a8ff", "export async function migrateUsers(db) {"],
      ["#e6edf3", "  const users = await db.user.findMany();"],
      ["#e6edf3", "  for (const u of users) {"],
      ["#79c0ff", "    await kc.users.create({"],
      ["#a5d6ff", "      id: u.sub,          // keep UUIDs"],
      ["#a5d6ff", "      email: u.email,"],
      ["#a5d6ff", "      credentials: [bcrypt(u.hash)],"],
      ["#79c0ff", "    });"],
      ["#e6edf3", "  }"],
      ["#ff7b72", "  return { migrated: users.length };"],
      ["#e6edf3", "}"],
      ["#7d8590", ""],
      ["#7d8590", "// $ npm test"],
      ["#3fb950", "// ✓ 142 passed  (2.3s)"],
    ];
    lines.forEach(([col, t], i) => {
      g.fillStyle = "#484f58";
      g.fillText(String(i + 1).padStart(2, " "), 162, 56 + i * 24);
      g.fillStyle = col;
      g.fillText(t, 192, 56 + i * 24);
    });
    g.fillStyle = "#f97316";
    g.fillRect(0, 444, 768, 16);
    g.fillStyle = "#fff";
    g.font = "11px monospace";
    g.fillText("main ✓   TypeScript   UTF-8", 10, 456);
  });
}

export function SideMonitor({ position, rotationY }: { position: [number, number, number]; rotationY: number }) {
  const tex = useMemo(codeTexture, []);
  const w = 1.25;
  const h = w * 0.6;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <Bezel w={w} h={h} />
      <mesh position={[0, 0, 0.026]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      <Stand h={h} />
    </group>
  );
}

/* =========================== Keyboard =========================== */

type Key = [label: string, units: number, accent?: boolean];
const ROWS: Key[][] = [
  [["Esc", 1, true], ["1", 1], ["2", 1], ["3", 1], ["4", 1], ["5", 1], ["6", 1], ["7", 1], ["8", 1], ["9", 1], ["0", 1], ["-", 1], ["=", 1], ["⌫", 2]],
  [["Tab", 1.5], ["Q", 1], ["W", 1], ["E", 1], ["R", 1], ["T", 1], ["Y", 1], ["U", 1], ["I", 1], ["O", 1], ["P", 1], ["[", 1], ["]", 1], ["\\", 1.5]],
  [["Caps", 1.75], ["A", 1], ["S", 1], ["D", 1], ["F", 1], ["G", 1], ["H", 1], ["J", 1], ["K", 1], ["L", 1], [";", 1], ["'", 1], ["Enter", 2.25, true]],
  [["Shift", 2.25], ["Z", 1], ["X", 1], ["C", 1], ["V", 1], ["B", 1], ["N", 1], ["M", 1], [",", 1], [".", 1], ["/", 1], ["Shift", 2.75]],
  [["Ctrl", 1.5], ["Win", 1.25], ["Alt", 1.25], ["", 6.25, true], ["Alt", 1.25], ["Fn", 1.25], ["Ctrl", 2.25]],
];
const U = 0.074;

export function Keyboard({ dark, position }: Dark & { position: [number, number, number] }) {
  const glow = useRef<THREE.MeshBasicMaterial>(null);
  const keys = useMemo(() => {
    const out: { x: number; z: number; w: number; accent: boolean; label: string }[] = [];
    ROWS.forEach((row, r) => {
      let x = -7.5 * U;
      row.forEach(([label, units, accent]) => {
        out.push({ x: x + (units * U) / 2, z: (r - 2) * U, w: units * U - 0.009, accent: !!accent, label });
        x += units * U;
      });
    });
    return out;
  }, []);
  const legends = useMemo(
    () =>
      canvasTexture(1500, 500, (g) => {
        g.clearRect(0, 0, 1500, 500);
        g.textAlign = "center";
        g.textBaseline = "middle";
        keys.forEach((k) => {
          if (!k.label) return;
          g.font = `600 ${k.label.length > 1 ? 22 : 32}px sans-serif`;
          g.fillStyle = k.accent ? "#ffffff" : dark ? "#e5e7eb" : "#4b5563";
          g.fillText(k.label, ((k.x + 7.5 * U) / (15 * U)) * 1500, ((k.z + 2.5 * U) / (5 * U)) * 500);
        });
      }),
    [keys, dark],
  );
  useFrame(({ clock }) => {
    if (glow.current) glow.current.color.setHSL((clock.getElapsedTime() * 0.08) % 1, 1, 0.55);
  });
  const capColor = dark ? "#2b2f37" : "#f4f4f5";
  return (
    <group position={position}>
      {/* RGB underglow, picked up by bloom */}
      <mesh position={[0, 0.003, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[15 * U + 0.06, 5 * U + 0.06]} />
        <meshBasicMaterial ref={glow} toneMapped={false} transparent opacity={dark ? 0.9 : 0.55} />
      </mesh>
      <RoundedBox args={[15 * U + 0.03, 0.035, 5 * U + 0.03]} radius={0.012} position={[0, 0.022, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={dark ? "#1b1e24" : "#d4d4d8"} metalness={0.4} roughness={0.4} />
      </RoundedBox>
      {keys.map((k, i) => (
        <RoundedBox key={i} args={[k.w, 0.026, U - 0.009]} radius={0.006} smoothness={2} position={[k.x, 0.052, k.z]} castShadow>
          <meshStandardMaterial color={k.accent ? "#ea580c" : capColor} roughness={0.55} />
        </RoundedBox>
      ))}
      <mesh position={[0, 0.0656, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[15 * U, 5 * U]} />
        <meshBasicMaterial map={legends} transparent toneMapped={false} depthWrite={false} />
      </mesh>
    </group>
  );
}

/* =========================== Mouse + pad =========================== */

export function MouseAndPad({ dark, position }: Dark & { position: [number, number, number] }) {
  return (
    <group position={position}>
      <RoundedBox args={[0.62, 0.006, 0.5]} radius={0.003} position={[0, 0.003, 0]} receiveShadow>
        <meshStandardMaterial color={dark ? "#111214" : "#2a2c31"} roughness={0.95} />
      </RoundedBox>
      <group position={[0.05, 0.03, 0.02]} rotation={[0, -0.15, 0]}>
        <mesh scale={[0.55, 0.32, 1]} castShadow>
          <sphereGeometry args={[0.11, 32, 24]} />
          <meshStandardMaterial color={dark ? "#e5e7eb" : "#f8fafc"} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.032, -0.045]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.009, 0.009, 0.02, 16]} />
          <meshStandardMaterial color="#ea580c" emissive="#ea580c" emissiveIntensity={dark ? 1.5 : 0.2} />
        </mesh>
      </group>
    </group>
  );
}

/* =========================== Small desk props =========================== */

export function PencilHolder({ position }: { position: [number, number, number] }) {
  const mesh = useMemo(
    () =>
      canvasTexture(256, 256, (g) => {
        g.clearRect(0, 0, 256, 256);
        g.strokeStyle = "#fff";
        g.lineWidth = 3;
        for (let i = 0; i <= 256; i += 16) {
          g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke();
          g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke();
        }
      }, [3, 2]),
    [],
  );
  const pens: [string, number, number, number][] = [
    ["#f59e0b", -0.03, 0.02, 0.18], ["#ef4444", 0.035, -0.01, -0.15], ["#3b82f6", 0, -0.035, 0.08],
    ["#22c55e", -0.025, -0.02, -0.2], ["#a855f7", 0.03, 0.03, 0.22], ["#ea580c", 0.005, 0.035, -0.05],
  ];
  return (
    <group position={position}>
      <mesh position={[0, 0.11, 0]} castShadow>
        <cylinderGeometry args={[0.075, 0.07, 0.22, 32, 1, true]} />
        <meshStandardMaterial color="#1f2937" alphaMap={mesh} transparent side={THREE.DoubleSide} metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.004, 0]}>
        <cylinderGeometry args={[0.07, 0.07, 0.008, 32]} />
        <meshStandardMaterial color="#1f2937" metalness={0.6} />
      </mesh>
      {pens.map(([c, x, z, tilt], i) => (
        <group key={i} position={[x, 0.2, z]} rotation={[tilt * 0.6, 0, tilt]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.009, 0.009, 0.34, 6]} />
            <meshStandardMaterial color={c} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.185, 0]}>
            <coneGeometry args={[0.009, 0.03, 6]} />
            <meshStandardMaterial color="#e8c9a0" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function Mug({ dark, position }: Dark & { position: [number, number, number] }) {
  const tex = useMemo(
    () =>
      canvasTexture(512, 192, (g) => {
        g.fillStyle = dark ? "#1f2937" : "#fafaf9";
        g.fillRect(0, 0, 512, 192);
        g.fillStyle = "#ea580c";
        g.font = "bold 64px monospace";
        g.textAlign = "center";
        g.fillText("</>", 128, 118);
        g.font = "600 30px sans-serif";
        g.fillText("deploy", 384, 92);
        g.fillText("on Friday?", 384, 130);
      }),
    [dark],
  );
  return (
    <group position={position} rotation={[0, -0.9, 0]}>
      <mesh position={[0, 0.1, 0]} castShadow>
        <cylinderGeometry args={[0.075, 0.07, 0.2, 40, 1, true]} />
        <meshStandardMaterial map={tex} roughness={0.3} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.003, 0]}>
        <cylinderGeometry args={[0.07, 0.07, 0.006, 40]} />
        <meshStandardMaterial color={dark ? "#1f2937" : "#fafaf9"} />
      </mesh>
      <mesh position={[0, 0.17, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.068, 32]} />
        <meshStandardMaterial color="#3b2416" roughness={0.2} />
      </mesh>
      <mesh position={[0.085, 0.1, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <torusGeometry args={[0.045, 0.012, 12, 24, Math.PI]} />
        <meshStandardMaterial color={dark ? "#1f2937" : "#fafaf9"} roughness={0.3} />
      </mesh>
    </group>
  );
}

export function DeskLamp({ dark, position }: Dark & { position: [number, number, number] }) {
  const target = useMemo(() => new THREE.Object3D(), []);
  const black = <meshStandardMaterial color="#14161a" metalness={0.5} roughness={0.35} />;
  return (
    <group position={position} rotation={[0, -0.6, 0]}>
      <mesh position={[0, 0.015, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.18, 0.03, 40]} />
        {black}
      </mesh>
      {/* lower arm */}
      <mesh position={[0.08, 0.36, 0]} rotation={[0, 0, -0.25]} castShadow>
        <cylinderGeometry args={[0.014, 0.014, 0.72, 12]} />
        {black}
      </mesh>
      <mesh position={[0.17, 0.71, 0]}>
        <sphereGeometry args={[0.03, 16, 16]} />
        {black}
      </mesh>
      {/* upper arm */}
      <mesh position={[-0.04, 0.85, 0]} rotation={[0, 0, 1.0]} castShadow>
        <cylinderGeometry args={[0.012, 0.012, 0.5, 12]} />
        {black}
      </mesh>
      <group position={[-0.27, 0.97, 0]} rotation={[0, 0, 0.55]}>
        <mesh castShadow>
          <coneGeometry args={[0.16, 0.26, 40, 1, true]} />
          <meshStandardMaterial color="#14161a" metalness={0.5} roughness={0.35} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, -0.06, 0]}>
          <sphereGeometry args={[0.055, 20, 20]} />
          <meshStandardMaterial color="#fff6dc" emissive="#ffcf87" emissiveIntensity={dark ? 6 : 0.3} toneMapped={false} />
        </mesh>
        <primitive object={target} position={[0, -2, 0]} />
        <spotLight
          position={[0, -0.08, 0]}
          target={target}
          angle={0.75}
          penumbra={0.7}
          intensity={dark ? 14 : 0}
          distance={5}
          color="#ffcf8a"
          castShadow={dark}
          shadow-mapSize={[512, 512]}
          shadow-bias={-0.0005}
        />
      </group>
    </group>
  );
}

/** Mini-ITX PC with a glass side and glowing fans. */
export function PC({ dark, position }: Dark & { position: [number, number, number] }) {
  const fans = useRef<THREE.Group>(null);
  const rgb = useRef<THREE.MeshBasicMaterial[]>([]);
  useFrame(({ clock }, dt) => {
    fans.current?.children.forEach((f) => (f.rotation.z += dt * 6));
    const t = clock.getElapsedTime();
    rgb.current.forEach((m, i) => m?.color.setHSL((t * 0.08 + i * 0.12) % 1, 1, 0.55));
  });
  return (
    <group position={position} rotation={[0, -0.35, 0]}>
      <RoundedBox args={[0.36, 0.62, 0.62]} radius={0.02} position={[0, 0.31, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={dark ? "#0f1115" : "#e7e5e4"} metalness={0.3} roughness={0.5} />
      </RoundedBox>
      {/* glass side panel facing camera-left */}
      <mesh position={[-0.182, 0.31, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[0.56, 0.56]} />
        <meshStandardMaterial color="#0b0d12" metalness={0.9} roughness={0.05} transparent opacity={0.85} />
      </mesh>
      <group ref={fans} position={[-0.17, 0.31, 0]} rotation={[0, -Math.PI / 2, 0]}>
        {[-0.15, 0.15].map((y, i) => (
          <group key={y} position={[0.12, y, 0]}>
            <mesh>
              <torusGeometry args={[0.09, 0.008, 8, 40]} />
              <meshBasicMaterial ref={(m) => { if (m) rgb.current[i] = m; }} toneMapped={false} />
            </mesh>
            {[0, 1, 2, 3, 4].map((b) => (
              <mesh key={b} rotation={[0, 0, (b / 5) * Math.PI * 2]} position={[0, 0, 0.002]}>
                <planeGeometry args={[0.02, 0.15]} />
                <meshStandardMaterial color="#1f2937" side={THREE.DoubleSide} />
              </mesh>
            ))}
          </group>
        ))}
        <mesh position={[-0.12, 0, 0]}>
          <boxGeometry args={[0.12, 0.4, 0.02]} />
          <meshBasicMaterial ref={(m) => { if (m) rgb.current[2] = m; }} toneMapped={false} />
        </mesh>
      </group>
      {/* power LED */}
      <mesh position={[0.1, 0.58, 0.312]}>
        <circleGeometry args={[0.01, 16]} />
        <meshBasicMaterial color="#22c55e" toneMapped={false} />
      </mesh>
    </group>
  );
}

/** A small STEM-kit robot — a nod to what STEMbotix makes. */
export function Robot({ position }: { position: [number, number, number] }) {
  const eyes = useRef<THREE.MeshStandardMaterial[]>([]);
  const head = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const blink = Math.sin(t * 1.3) > 0.97 ? 0 : 2.2;
    eyes.current.forEach((m) => m && (m.emissiveIntensity = blink));
    if (head.current) head.current.rotation.y = Math.sin(t * 0.7) * 0.45;
  });
  return (
    <group position={position} rotation={[0, 0.55, 0]} scale={0.85}>
      {[-0.18, 0.18].map((x) => (
        <mesh key={x} position={[x, 0.08, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.08, 0.08, 0.06, 28]} />
          <meshStandardMaterial color="#111827" roughness={0.8} />
        </mesh>
      ))}
      <RoundedBox args={[0.32, 0.22, 0.28]} radius={0.03} position={[0, 0.2, 0]} castShadow>
        <meshStandardMaterial color="#ea580c" roughness={0.4} />
      </RoundedBox>
      <mesh position={[0, 0.2, 0.142]}>
        <planeGeometry args={[0.16, 0.08]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      <group ref={head} position={[0, 0.42, 0]}>
        <RoundedBox args={[0.27, 0.19, 0.21]} radius={0.035} castShadow>
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </RoundedBox>
        {[-0.06, 0.06].map((x, i) => (
          <mesh key={x} position={[x, 0.01, 0.107]}>
            <sphereGeometry args={[0.026, 16, 16]} />
            <meshStandardMaterial ref={(m) => { if (m) eyes.current[i] = m; }} color="#22d3ee" emissive="#22d3ee" emissiveIntensity={2} toneMapped={false} />
          </mesh>
        ))}
        <mesh position={[0, 0.15, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.12]} />
          <meshStandardMaterial color="#64748b" />
        </mesh>
        <mesh position={[0, 0.22, 0]}>
          <sphereGeometry args={[0.025, 12, 12]} />
          <meshStandardMaterial color="#f97316" emissive="#f97316" emissiveIntensity={1.5} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

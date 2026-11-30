import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, RoundedBox } from "@react-three/drei";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { profile } from "../data";

type Props = { dark: boolean; zoom: number };

/* ---------- Canvas textures for the two monitors ---------- */

function useCodeTexture(dark: boolean) {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 320;
    const g = c.getContext("2d")!;
    g.fillStyle = "#0f172a";
    g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = "#1e293b";
    g.fillRect(0, 0, c.width, 22);
    ["#ef4444", "#f59e0b", "#22c55e"].forEach((col, i) => {
      g.fillStyle = col;
      g.beginPath();
      g.arc(14 + i * 16, 11, 5, 0, Math.PI * 2);
      g.fill();
    });
    g.font = "13px monospace";
    g.fillStyle = "#64748b";
    g.fillText("keycloak-migration.ts", 70, 15);
    const lines: [string, string][] = [
      ["#c084fc", "export async function migrateUsers() {"],
      ["#94a3b8", "  const users = await lms.user.findMany();"],
      ["#94a3b8", "  for (const u of users) {"],
      ["#fdba74", "    await keycloak.users.create({"],
      ["#fbbf24", "      id: u.sub,  // keep the UUID"],
      ["#fbbf24", "      credentials: [bcrypt(u.hash)],"],
      ["#fdba74", "    });"],
      ["#94a3b8", "  }"],
      ["#c084fc", "  return { migrated: users.length };"],
      ["#94a3b8", "}"],
      ["#64748b", ""],
      ["#64748b", "// $ npm run release -- --env=uat"],
      ["#22c55e", "// ✓ 142 tests passed"],
    ];
    lines.forEach(([col, t], i) => {
      g.fillStyle = "#475569";
      g.fillText(String(i + 1).padStart(2, " "), 8, 46 + i * 20);
      g.fillStyle = col;
      g.fillText(t, 36, 46 + i * 20);
    });
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [dark]);
}

function useProfileTexture(dark: boolean) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    document.fonts?.ready.then(() => setReady(true));
  }, []);
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 640;
    c.height = 400;
    const g = c.getContext("2d")!;
    g.fillStyle = dark ? "#111827" : "#fbfaf7";
    g.fillRect(0, 0, c.width, c.height);
    // avatar
    const grad = g.createLinearGradient(220, 70, 300, 150);
    grad.addColorStop(0, "#fb923c");
    grad.addColorStop(1, "#ea580c");
    g.fillStyle = grad;
    g.beginPath();
    g.arc(150, 150, 62, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#fff";
    g.font = "600 52px Manrope, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("TD", 150, 152);
    // name
    g.textAlign = "left";
    g.fillStyle = dark ? "#fdba74" : "#ea580c";
    g.font = "64px 'Dancing Script', cursive";
    g.fillText(profile.name, 240, 130);
    g.fillStyle = dark ? "#cbd5e1" : "#334155";
    g.font = "500 26px Manrope, sans-serif";
    g.fillText(`${profile.role} @ ${profile.company}`, 244, 185);
    // chips
    const chips = ["LMS", "Keycloak SSO", "AWS", "QA"];
    let x = 70;
    g.font = "600 20px Manrope, sans-serif";
    chips.forEach((t) => {
      const w = g.measureText(t).width + 32;
      g.fillStyle = dark ? "#1f2937" : "#fff1e6";
      g.beginPath();
      g.roundRect(x, 270, w, 44, 22);
      g.fill();
      g.fillStyle = dark ? "#fdba74" : "#ea580c";
      g.fillText(t, x + 16, 293);
      x += w + 14;
    });
    g.fillStyle = dark ? "#64748b" : "#94a3b8";
    g.font = "400 18px Manrope, sans-serif";
    g.fillText(profile.location, 70, 360);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [dark, ready]);
}

/* ---------- Props on the desk ---------- */

function Monitor({ position, rotationY, texture, width = 1.6 }: { position: [number, number, number]; rotationY: number; texture: THREE.Texture; width?: number }) {
  const h = width * 0.625;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <RoundedBox args={[width + 0.08, h + 0.08, 0.06]} radius={0.02} castShadow>
        <meshStandardMaterial color="#1f2937" roughness={0.5} />
      </RoundedBox>
      <mesh position={[0, 0, 0.032]}>
        <planeGeometry args={[width, h]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
      <mesh position={[0, -h / 2 - 0.25, -0.05]} castShadow>
        <boxGeometry args={[0.08, 0.5, 0.05]} />
        <meshStandardMaterial color="#374151" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0, -h / 2 - 0.49, 0]} castShadow>
        <boxGeometry args={[0.5, 0.02, 0.3]} />
        <meshStandardMaterial color="#374151" metalness={0.6} roughness={0.3} />
      </mesh>
    </group>
  );
}

function Lamp({ on }: { on: boolean }) {
  return (
    <group position={[2.05, 0, -0.35]} rotation={[0, -0.5, 0]}>
      <mesh position={[0, 0.02, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.2, 0.04, 32]} />
        <meshStandardMaterial color="#111827" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.55, 0]} rotation={[0, 0, 0.12]} castShadow>
        <cylinderGeometry args={[0.02, 0.02, 1.1, 12]} />
        <meshStandardMaterial color="#111827" />
      </mesh>
      <group position={[-0.25, 1.08, 0]} rotation={[0, 0, 0.9]}>
        <mesh castShadow>
          <coneGeometry args={[0.2, 0.32, 32, 1, true]} />
          <meshStandardMaterial color="#111827" side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, -0.1, 0]}>
          <sphereGeometry args={[0.06, 16, 16]} />
          <meshStandardMaterial color="#fff7d6" emissive="#ffd27a" emissiveIntensity={on ? 3 : 0.2} />
        </mesh>
        <pointLight position={[0, -0.25, 0]} intensity={on ? 3 : 0} distance={4} color="#ffcf87" castShadow />
      </group>
    </group>
  );
}

/** A small STEM-kit robot — a nod to what STEMbotix makes. */
function Robot() {
  const eye = useRef<THREE.MeshStandardMaterial>(null);
  const head = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (eye.current) eye.current.emissiveIntensity = 1.5 + Math.sin(t * 3) * 1.2;
    if (head.current) head.current.rotation.y = Math.sin(t * 0.8) * 0.4;
  });
  return (
    <group position={[-1.75, 0, 0.45]} rotation={[0, 0.5, 0]} scale={0.9}>
      {[-0.17, 0.17].map((x) => (
        <mesh key={x} position={[x, 0.08, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.08, 0.08, 0.06, 24]} />
          <meshStandardMaterial color="#111827" />
        </mesh>
      ))}
      <RoundedBox args={[0.32, 0.22, 0.26]} radius={0.03} position={[0, 0.2, 0]} castShadow>
        <meshStandardMaterial color="#f97316" roughness={0.4} />
      </RoundedBox>
      <group ref={head} position={[0, 0.42, 0]}>
        <RoundedBox args={[0.26, 0.18, 0.2]} radius={0.03} castShadow>
          <meshStandardMaterial color="#f8fafc" roughness={0.3} />
        </RoundedBox>
        {[-0.06, 0.06].map((x) => (
          <mesh key={x} position={[x, 0.01, 0.105]}>
            <sphereGeometry args={[0.025, 16, 16]} />
            <meshStandardMaterial ref={x < 0 ? eye : undefined} color="#22d3ee" emissive="#22d3ee" emissiveIntensity={2} />
          </mesh>
        ))}
        <mesh position={[0, 0.15, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.12]} />
          <meshStandardMaterial color="#64748b" />
        </mesh>
        <mesh position={[0, 0.22, 0]}>
          <sphereGeometry args={[0.025, 12, 12]} />
          <meshStandardMaterial color="#f97316" emissive="#f97316" emissiveIntensity={1.2} />
        </mesh>
      </group>
    </group>
  );
}

function Plant() {
  return (
    <group position={[2.05, 0, 0.5]}>
      <mesh position={[0, 0.13, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.1, 0.26, 24]} />
        <meshStandardMaterial color="#e7d8c4" roughness={0.9} />
      </mesh>
      {Array.from({ length: 7 }).map((_, i) => {
        const a = (i / 7) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.07, 0.38, Math.sin(a) * 0.07]} rotation={[Math.sin(a) * 0.5, a, Math.cos(a) * 0.5]} castShadow>
            <sphereGeometry args={[0.09, 12, 12]} />
            <meshStandardMaterial color={i % 2 ? "#15803d" : "#16a34a"} roughness={0.8} />
          </mesh>
        );
      })}
    </group>
  );
}

function Mug() {
  return (
    <group position={[1.25, 0, 0.55]}>
      <mesh position={[0, 0.1, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.075, 0.2, 24]} />
        <meshStandardMaterial color="#ea580c" roughness={0.5} />
      </mesh>
      <mesh position={[0.09, 0.1, 0]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.05, 0.012, 8, 20]} />
        <meshStandardMaterial color="#ea580c" />
      </mesh>
    </group>
  );
}

function Desk({ dark }: { dark: boolean }) {
  return (
    <group>
      <mesh position={[0, -0.04, 0]} receiveShadow castShadow>
        <boxGeometry args={[5.4, 0.08, 2]} />
        <meshStandardMaterial color={dark ? "#5b4636" : "#c8a27c"} roughness={0.7} />
      </mesh>
      {/* front apron + floor so the desk doesn't float */}
      <mesh position={[0, -0.9, 0.2]} receiveShadow>
        <boxGeometry args={[5.2, 1.7, 1.4]} />
        <meshStandardMaterial color={dark ? "#4a3a2d" : "#b08a66"} roughness={0.8} />
      </mesh>
      <mesh position={[0, -1.75, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[20, 10]} />
        <meshStandardMaterial color={dark ? "#111827" : "#d9d2c7"} roughness={1} />
      </mesh>
      {/* keyboard */}
      <RoundedBox args={[1.1, 0.04, 0.34]} radius={0.015} position={[0.2, 0.02, 0.55]} castShadow>
        <meshStandardMaterial color={dark ? "#1f2937" : "#e5e7eb"} />
      </RoundedBox>
      {Array.from({ length: 4 }).map((_, r) =>
        Array.from({ length: 14 }).map((_, c) => (
          <mesh key={`${r}-${c}`} position={[0.2 - 0.48 + c * 0.074, 0.045, 0.43 + r * 0.075]}>
            <boxGeometry args={[0.06, 0.015, 0.06]} />
            <meshStandardMaterial color={dark ? "#374151" : "#f9fafb"} />
          </mesh>
        )),
      )}
      {/* mouse */}
      <mesh position={[1.0, 0.03, 0.6]} scale={[0.6, 0.35, 1]} castShadow>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshStandardMaterial color={dark ? "#1f2937" : "#e5e7eb"} />
      </mesh>
    </group>
  );
}

function Room({ dark }: { dark: boolean }) {
  return (
    <group>
      {/* back wall */}
      <mesh position={[0, 1.5, -1.3]} receiveShadow>
        <planeGeometry args={[14, 6]} />
        <meshStandardMaterial color={dark ? "#1e293b" : "#ece7df"} roughness={1} />
      </mesh>
      {/* window */}
      <group position={[0, 2.35, -1.28]}>
        <mesh>
          <planeGeometry args={[4.4, 1.5]} />
          <meshBasicMaterial color={dark ? "#0b1530" : "#bfe3f5"} toneMapped={false} />
        </mesh>
        {dark &&
          Array.from({ length: 24 }).map((_, i) => (
            <mesh key={i} position={[((i * 37) % 42) / 10 - 2.1, ((i * 53) % 13) / 10 - 0.6, 0.01]}>
              <circleGeometry args={[0.012 + (i % 3) * 0.006, 8]} />
              <meshBasicMaterial color="#e2e8f0" />
            </mesh>
          ))}
        {!dark && (
          <mesh position={[1.3, 0.3, 0.01]}>
            <circleGeometry args={[0.22, 32]} />
            <meshBasicMaterial color="#fff4c2" />
          </mesh>
        )}
        {/* vertical blinds */}
        {Array.from({ length: 22 }).map((_, i) => (
          <mesh key={`slat-${i}`} position={[-2.1 + i * 0.2, 0, 0.035]} rotation={[0, 0.9, 0]}>
            <boxGeometry args={[0.13, 1.5, 0.005]} />
            <meshStandardMaterial color={dark ? "#94a3b8" : "#f8fafc"} roughness={0.6} />
          </mesh>
        ))}
        {/* frame */}
        <mesh position={[0, 0, 0.02]}>
          <boxGeometry args={[4.5, 0.06, 0.04]} />
          <meshStandardMaterial color="#6b4f3a" />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[0, s * 0.78, 0.02]}>
            <boxGeometry args={[4.6, 0.08, 0.06]} />
            <meshStandardMaterial color="#6b4f3a" />
          </mesh>
        ))}
        {[-2.25, -0.75, 0.75, 2.25].map((x) => (
          <mesh key={x} position={[x, 0, 0.02]}>
            <boxGeometry args={[0.07, 1.6, 0.06]} />
            <meshStandardMaterial color="#6b4f3a" />
          </mesh>
        ))}
      </group>
      {/* shelf with books */}
      <group position={[-2.6, 2.4, -1.15]}>
        <mesh castShadow>
          <boxGeometry args={[1.1, 0.04, 0.25]} />
          <meshStandardMaterial color="#6b4f3a" />
        </mesh>
        {["#0d9488", "#f59e0b", "#6366f1", "#ef4444", "#334155"].map((c, i) => (
          <mesh key={c} position={[-0.4 + i * 0.13, 0.17, 0]} rotation={[0, 0, i === 4 ? 0.25 : 0]} castShadow>
            <boxGeometry args={[0.1, 0.3 + (i % 2) * 0.05, 0.2]} />
            <meshStandardMaterial color={c} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* ---------- Camera: gentle mouse parallax + dolly toward the monitor on scroll ---------- */

function CameraRig({ zoom }: { zoom: number }) {
  const { camera, pointer } = useThree();
  const target = useMemo(() => new THREE.Vector3(0.3, 0.75, -0.3), []);
  useFrame(() => {
    const z = Math.min(Math.max(zoom, 0), 1);
    const base = new THREE.Vector3(0.3 + pointer.x * 0.35, 1.6 + pointer.y * 0.15 - z * 0.6, 4.3 - z * 2.6);
    camera.position.lerp(base, 0.06);
    camera.lookAt(target);
  });
  return null;
}

export default function DeskScene({ dark, zoom }: Props) {
  const code = useCodeTexture(dark);
  const card = useProfileTexture(dark);
  return (
    <Canvas shadows dpr={[1, 2]} camera={{ position: [0.3, 1.6, 4.3], fov: 44 }} gl={{ antialias: true }}>
      <color attach="background" args={[dark ? "#121212" : "#f5f5f4"]} />
      <ambientLight intensity={dark ? 0.35 : 0.8} />
      <directionalLight
        position={[2, 4, 3]}
        intensity={dark ? 0.35 : 1.4}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
      />
      <Room dark={dark} />
      <Desk dark={dark} />
      <Monitor position={[-1.0, 0.82, -0.35]} rotationY={0.32} texture={code} width={1.3} />
      <Monitor position={[0.55, 0.92, -0.45]} rotationY={-0.05} texture={card} width={1.7} />
      <Lamp on={dark} />
      <Robot />
      <Plant />
      <Mug />
      <ContactShadows position={[0, 0.001, 0]} opacity={0.35} scale={6} blur={2.5} far={1} />
      <CameraRig zoom={zoom} />
    </Canvas>
  );
}

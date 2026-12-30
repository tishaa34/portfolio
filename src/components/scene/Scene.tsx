import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { EXRLoader, type OrbitControls as OrbitControlsImpl } from "three-stdlib";
// CC0 HDR environment maps (Poly Haven via @pmndrs/assets). Only the one for the current theme is fetched.
import dayHdr from "../../assets/day.exr?url";
import nightHdr from "../../assets/night.exr?url";
import { DeskLamp, DeskTop, Keyboard, MainMonitor, MouseAndPad, Mug, PC, PencilHolder, Robot, SideMonitor } from "./Desk";
import { Room, Sunlight } from "./Room";

// Bloom + vignette are desktop-only, so phones never download them.
const Effects = lazy(() => import("./Effects"));

export type SceneProps = {
  dark: boolean;
  exploring: boolean;
  scroll: number; // 0 at top of page → 1 after one viewport of scrolling
  mobile: boolean;
  visible: boolean; // false once the hero is scrolled away: stops rendering
  onReady?: () => void;
};

const HOME = new THREE.Vector3(0.3, 1.38, 3.45);
const TARGET = new THREE.Vector3(0.3, 0.6, -0.4);

/** Default: gentle mouse parallax + dolly toward the monitor as the page scrolls.
 *  Exploring: orbit/pan/zoom freely, then spring back home after letting go. */
function CameraRig({ exploring, scroll }: { exploring: boolean; scroll: number }) {
  const { camera, pointer, clock, size } = useThree();
  // Portrait screens: pull the camera back and widen the lens so the desk still fits.
  const aspect = size.width / size.height;
  const fit = Math.min(Math.max(1.05 / aspect, 1), 1.3);
  const home = useMemo(() => TARGET.clone().add(HOME.clone().sub(TARGET).multiplyScalar(fit)), [fit]);
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = aspect < 1 ? 52 : 42;
    cam.updateProjectionMatrix();
  }, [aspect, camera]);
  const controls = useRef<OrbitControlsImpl>(null);
  const interacting = useRef(false);
  const releasedAt = useRef(0);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }, dt) => {
    if (exploring) {
      const c = controls.current;
      if (!c || interacting.current) return;
      if (clock.getElapsedTime() - releasedAt.current < 0.8) return; // brief pause, then the elastic pull home
      const k = 1 - Math.exp(-dt * 2.2);
      camera.position.lerp(home, k);
      c.target.lerp(TARGET, k);
      c.update();
      return;
    }
    const z = Math.min(Math.max(scroll, 0), 1);
    tmp.set(home.x + pointer.x * 0.3, home.y + pointer.y * 0.12 - z * 0.45, home.z - z * 1.7);
    camera.position.lerp(tmp, 1 - Math.exp(-dt * 4));
    camera.lookAt(TARGET);
  });

  if (!exploring) return null;
  return (
    <OrbitControls
      ref={controls}
      makeDefault
      target={TARGET}
      enableDamping
      dampingFactor={0.08}
      minDistance={0.9}
      maxDistance={5.5}
      minPolarAngle={0.35}
      maxPolarAngle={Math.PI / 2 - 0.05}
      minAzimuthAngle={-1.1}
      maxAzimuthAngle={1.1}
      onStart={() => (interacting.current = true)}
      onEnd={() => {
        interacting.current = false;
        releasedAt.current = clock.getElapsedTime();
      }}
    />
  );
}

const envCache = new Map<string, Promise<THREE.Texture>>();
function loadEnv(url: string) {
  let p = envCache.get(url);
  if (!p) {
    p = new EXRLoader().loadAsync(url).then((t) => {
      t.mapping = THREE.EquirectangularReflectionMapping;
      return t;
    });
    p.catch(() => envCache.delete(url));
    envCache.set(url, p);
  }
  return p;
}

/** Image-based lighting. Keeps the old map while the other theme's one loads, so toggling never blanks the room. */
function EnvironmentLight({ dark, onLoaded }: { dark: boolean; onLoaded: () => void }) {
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    let live = true;
    scene.environmentIntensity = 0.55;
    loadEnv(dark ? nightHdr : dayHdr)
      .then((t) => live && (scene.environment = t))
      .catch(() => {}) // the lamps and sunlight still light the room
      .finally(() => live && onLoaded());
    return () => {
      live = false;
    };
  }, [dark, scene, onLoaded]);
  return null;
}

/** Signals ready once a complete frame is on screen, so the still image can fade out. */
function Ready({ onReady }: { onReady?: () => void }) {
  const frames = useRef(0);
  useFrame(() => {
    if (++frames.current === 3) onReady?.();
  });
  return null;
}

function World({ dark, exploring, mobile }: Pick<SceneProps, "dark" | "exploring" | "mobile">) {
  return (
    <>
      <Sunlight dark={dark} mapSize={mobile ? 1024 : 1536} />
      <Room dark={dark} />
      <DeskTop dark={dark} />
      <SideMonitor position={[-1.15, 0.66, -0.4]} rotationY={0.38} />
      <MainMonitor dark={dark} exploring={exploring} position={[0.4, 0.76, -0.5]} />
      <Keyboard dark={dark} position={[0.25, 0, 0.42]} />
      <MouseAndPad dark={dark} position={[1.2, 0, 0.45]} />
      <Mug dark={dark} position={[1.75, 0, 0.25]} />
      <PencilHolder position={[-0.55, 0, -0.55]} />
      <DeskLamp dark={dark} position={[1.6, 0, -0.55]} />
      <PC dark={dark} position={[2.05, 0, -0.35]} />
      <Robot position={[-0.95, 0, 0.4]} />
      <ContactShadows position={[0, 0.002, 0]} opacity={0.3} scale={5} blur={2.4} far={0.6} frames={1} />
    </>
  );
}

export default function Scene({ dark, exploring, scroll, mobile, visible, onReady }: SceneProps) {
  const [lit, setLit] = useState(false);
  const onLoaded = useCallback(() => setLit(true), []);
  return (
    <Canvas
      frameloop={visible ? "always" : "never"}
      shadows="percentage"
      dpr={[1, 1.5]}
      camera={{ position: HOME.toArray(), fov: 42, near: 0.1, far: 40 }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: dark ? 1.0 : 1.05 }}
    >
      <color attach="background" args={[dark ? "#0b0d12" : "#e9e5df"]} />
      <EnvironmentLight dark={dark} onLoaded={onLoaded} />
      <Suspense fallback={null}>
        <World dark={dark} exploring={exploring} mobile={mobile} />
        {lit && <Ready onReady={onReady} />}
        {!mobile && <Effects dark={dark} />}
      </Suspense>
      <CameraRig exploring={exploring} scroll={scroll} />
    </Canvas>
  );
}

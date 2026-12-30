import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";

export default function Effects({ dark }: { dark: boolean }) {
  return (
    <EffectComposer multisampling={4}>
      <Bloom intensity={dark ? 0.9 : 0.35} luminanceThreshold={0.9} luminanceSmoothing={0.2} mipmapBlur />
      <Vignette offset={0.28} darkness={dark ? 0.7 : 0.45} />
    </EffectComposer>
  );
}

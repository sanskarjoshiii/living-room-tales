import { PALETTE } from './palette.js';

/** Non-shadow ambient fill. Cool from above (moonlit snow), warm-brown from the floor. */
export function Lighting() {
  return (
    <>
      <ambientLight color="#8fa6d8" intensity={0.42} />
      <hemisphereLight args={['#6c86c4', '#4a3426', 0.7]} />
      <directionalLight position={[1.5, 3.5, 5]} color={PALETTE.linen} intensity={0.22} />
    </>
  );
}

import { useEffect, useMemo } from 'react';
import { BoxGeometry, BufferAttribute, Color, type BufferGeometry } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export interface BoxSpec {
  position: readonly [number, number, number];
  size: readonly [number, number, number];
  color: string;
}

interface BoxBatchProps {
  boxes: readonly BoxSpec[];
  roughness?: number;
  metalness?: number;
  castShadow?: boolean;
  receiveShadow?: boolean;
}

/** Many coloured boxes (trim, panels, window sash…) merged into ONE draw call via vertex colours. */
export function BoxBatch({
  boxes,
  roughness = 0.62,
  metalness = 0,
  castShadow = false,
  receiveShadow = true,
}: BoxBatchProps) {
  const geometry = useMemo<BufferGeometry>(() => {
    const parts = boxes.map((b) => {
      const g = new BoxGeometry(b.size[0], b.size[1], b.size[2]);
      g.translate(b.position[0], b.position[1], b.position[2]);
      const c = new Color(b.color);
      const count = g.getAttribute('position').count;
      const colors = new Float32Array(count * 3);
      for (let i = 0; i < count; i += 1) {
        colors[i * 3] = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;
      }
      g.setAttribute('color', new BufferAttribute(colors, 3));
      return g;
    });
    const merged = mergeGeometries(parts, false);
    for (const p of parts) p.dispose();
    if (!merged) throw new Error('BoxBatch: nothing to merge');
    return merged;
  }, [boxes]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry} castShadow={castShadow} receiveShadow={receiveShadow}>
      <meshStandardMaterial vertexColors roughness={roughness} metalness={metalness} />
    </mesh>
  );
}

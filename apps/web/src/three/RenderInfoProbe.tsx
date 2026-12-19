import { useFrame } from '@react-three/fiber';

/** Dev only: exposes renderer stats on window so budgets (README §9) can be checked from a script. */
export function RenderInfoProbe() {
  useFrame(({ gl, scene }) => {
    let meshes = 0;
    let casters = 0;
    scene.traverseVisible((o) => {
      if ((o as { isMesh?: boolean }).isMesh || (o as { isPoints?: boolean }).isPoints) {
        meshes += 1;
        if (o.castShadow) casters += 1;
      }
    });
    (window as unknown as { __renderInfo?: unknown }).__renderInfo = {
      calls: gl.info.render.calls,
      meshes,
      casters,
      triangles: gl.info.render.triangles,
      geometries: gl.info.memory.geometries,
      textures: gl.info.memory.textures,
    };
  });
  return null;
}

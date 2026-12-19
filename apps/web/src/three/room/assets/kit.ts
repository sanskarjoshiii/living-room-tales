import { useGLTF } from '@react-three/drei';
import type { Group, Object3D } from 'three';
import type { FurnitureModel, HolidayModel, KaykitModel } from './models.generated.js';

/**
 * The three CC0 packs, each optimized into ONE glb by `scripts/build-models.mjs`
 * (see CREDITS.md). One glb = one download, one palette texture, one material.
 */
export const KIT_URLS = {
  kaykit: '/models/kaykit.glb',
  holiday: '/models/holiday.glb',
  furniture: '/models/furniture.glb',
} as const;

export type KitName = keyof typeof KIT_URLS;

export interface ModelByKit {
  kaykit: KaykitModel;
  holiday: HolidayModel;
  furniture: FurnitureModel;
}

export interface Kit {
  scene: Group;
}

/** Meshopt-compressed glb; Draco is deliberately off (its decoder would load from a CDN). */
export function useKit(kit: KitName): Kit {
  return useGLTF(KIT_URLS[kit], false, true) as unknown as Kit;
}

export function preloadKits(): void {
  for (const url of Object.values(KIT_URLS)) useGLTF.preload(url, false, true);
}

/** Finds a model's wrapper node by name (wrapper nodes are the glb's top-level children). */
export function findModel(kit: Kit, name: string): Object3D {
  const node = kit.scene.children.find((child) => child.name === name);
  if (!node) throw new Error(`Model "${name}" not found in kit`);
  return node;
}

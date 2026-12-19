# Room models

Three meshopt-compressed GLBs (~650 KB total), each holding many named top-level nodes that share one
palette texture. **Generated — do not edit by hand.**

| File | Pack | Models |
| --- | --- | --- |
| `kaykit.glb` | KayKit Furniture Bits | `models.generated.ts` → `KAYKIT_MODELS` |
| `holiday.glb` | Kenney Holiday Kit | `HOLIDAY_MODELS` |
| `furniture.glb` | Kenney Furniture Kit | `FURNITURE_MODELS` |

Rebuild (raw packs are CC0 downloads, not committed):

```
pnpm --filter @hometales/web models:build -- \
  --kaykit <dir with *.gltf> --holiday "<Holiday Kit>/Models/GLB format" --furniture "<Furniture Kit>/Models/GLTF format"
```

Load with `useKit('kaykit')` and place via `RoomLayout.tsx` (`StaticBatch` bakes placements into merged meshes).
Licences: see `/CREDITS.md`.

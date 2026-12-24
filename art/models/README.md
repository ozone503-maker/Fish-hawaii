# Fish Hawai'i 3D Crew Models

Textured glTF 2.0 (`.glb`) T-pose character models for the Fish Hawai'i crew, generated from the front-view T-pose reference sheets in `art/tpose/`.

## Current Models

| File | Character | Generator | License | Size | Height (units) | Orientation | Notes |
|---|---|---|---|---|---|---|---|
| `dave.glb` | Dave | TRELLIS (`trellis-community/TRELLIS`) | MIT | 1.39 MB | ~1.0 | Upright, facing +Z | Clean front and back, 1024x1024 embedded PNG texture (4,989 verts / 6,370 tris). |
| `ryan.glb` | Ryan | TRELLIS (`trellis-community/TRELLIS`), seed 0 | MIT | 1.40 MB | ~1.0 | Upright, facing +Z | Clean front/face, 1024x1024 embedded PNG texture (3,766 verts / 5,106 tris). Back is still dark. A seed-42 retry on Dec 23, 2026 did not make the back cleaner or brighter (back luminance 11.7 vs 13.8), so this file was kept. |
| `skippy.glb` | Skippy | TRELLIS (`trellis-community/TRELLIS`), seed 0 | MIT | 1.46 MB | ~1.0 | Upright, facing +Z | Clean front and T-pose, 1024x1024 embedded PNG texture (4,192 verts / 5,516 tris). Back is dark, similar to Ryan. |
| `ipo.glb` | Ipo | TRELLIS (`trellis-community/TRELLIS`), seed 0 | MIT | 1.52 MB | ~1.0 | Upright, facing +Z | Clean front and T-pose, 1024x1024 embedded PNG texture (5,297 verts / 7,122 tris). Back is darker than the front, but lighter than Skippy's or Ryan's. |
| `rich.glb` | Rich | TRELLIS (`trellis-community/TRELLIS`), seed 0 | MIT | 1.37 MB | ~1.0 | Upright, facing +Z | Clean front and T-pose with khaki bucket hat, blue t-shirt, khaki fishing vest and cargo shorts, 1024x1024 embedded PNG texture (4,426 verts / 5,958 tris). Back is clean and lit, not dark. |

## Scale Note

All five crew models are TRELLIS outputs normalized to roughly `1.0` unit tall, upright, and facing +Z. The earlier TripoSR placeholders for Skippy and Ipo (roughly `142–148` units tall) have been replaced.

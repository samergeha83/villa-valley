# Blender models for Villa Valley

`furniture.py` builds the furniture set in Blender (Python `bpy` 5.x, no GUI needed) and writes `assets/furniture.glb`.

```
pip install bpy            # Blender as a Python module (Python 3.13 wheel)
python3 tools/blender/furniture.py assets/furniture.glb
```

- One top-level node per item, named like the game's item id (`bed`, `sofa`, `stove` ...).
- Same size and origin as the old box models in `furn()` (metres, back of the item at z = -0.75).
- Material names are the game's colour keys (`#rrggbb`), so the colour picker (`tintItem`) still recolours the right part.
  Special names: `glass` and `water` are swapped for the game's own materials, `screen`, `chrome`, `gold`, `mirror`, `steel`.
- Metals are only half metallic because the game has no environment map.
- The game loads the file in `furnLoad()` (skipped with Graphics: Simple); `furn(t)` then clones the model, and falls back to the old boxes for anything missing.

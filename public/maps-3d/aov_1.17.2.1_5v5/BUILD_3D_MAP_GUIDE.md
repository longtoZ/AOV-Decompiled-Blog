# Building the Arena of Valor (v1.17.2.1) 5v5 3D Map Without Unity or Blender

This guide documents the complete pipeline we built to extract, assemble, light, and interactively view the **5v5 Antaris Battlefield** (`Scene_ARTIST_PGD_13double` / Scene `569`) from Arena of Valor v1.17.2.1 `.obb` assets using **Python** and **Three.js** in the browser.

---

## 1. Prerequisites & Source Paths

- **Python 3** with `UnityPy` and `Pillow`:
  ```powershell
  pip install UnityPy Pillow
  ```
  > **Important:** Use standard `UnityPy`, **not** `UnityPy_AOV`. `UnityPy_AOV` only supports newer `UnityFS` bundles, whereas v1.17.2.1 uses legacy `UnityRaw` / `UnityWeb` bundles.
- **Modern Web Browser** (Chrome, Edge, Firefox) for the Three.js viewer.
- **Extracted `.obb` `assets/` directory**, containing:
  - `game_resources.png` (90.7 MB — actually a `nifs` archive, not a PNG)
  - `bin/Data/` (split Unity asset files containing hero/tower/crystal meshes and textures)
- **Tools directory**: `Experiment/work/tools/ifs-unpacker/`
- **Output directory**: `Experiment/extracted_assets/scenes/aov_1.17.2.1/569/`

---

## 2. Step 1 — Unpack `game_resources.png` (`nifs` Archive)

Although named `.png`, `game_resources.png` starts with a `nifs` header. Unpack it into 687 raw `.dat` bundles (including `561.dat`, `569.dat`, and `572.dat`) using our Python port of `pubg_nifs_unpack.c`:

```powershell
cd C:\Users\VICTUS\Documents\AOV-Decompiled\Experiment\work\tools\ifs-unpacker
python nifs_unpack.py "<path-to-obb>\assets\game_resources.png" nifs_out
```

Key bundles produced in `nifs_out/`:
- `569.dat` (`CAB-Scene_ARTIST_PGD_13double`): Main 5v5 map meshes, materials, and textures.
- `572.dat`: Baked `LightmapFar-0` and `LightmapFar-1` textures.
- `561.dat`: Contains the skybox texture `PGD_11Sky01_D.png`.

---

## 3. Step 2 — Export Scene 569 Meshes, Textures, Materials & Lightmaps

Run the Three.js binary export pipeline from `Experiment/work/tools/ifs-unpacker/`:

1. **Export OBJ/Textures & RGBA-combined alpha cutouts (`*_rgba.png`)**:
   ```powershell
   python export_scenes_obj.py
   ```
   - Combines `_MainTex` + `_AlphaTex` into `*_rgba.png` for foliage/grass/props.
   - Filters duplicate `_M_` raw-model `GameObject`s (which carry leftover `-90°` X-axis FBX rotations) whenever a placed `_P_` sibling shares the same `mesh_id`.

2. **Export Material Metadata & Lightmaps**:
   ```powershell
   python export_threejs_meta.py
   ```
   - Produces `569/scene_materials.json` (22 materials, prioritizing `_MainTex > _Splat0 > _Splat1`).
   - Extracts `569/LightmapFar-0.png` and `569/LightmapFar-1.png` from `572.dat`.

3. **Export Deduplicated Binary Buffers for Three.js**:
   ```powershell
   python export_scene_threejs.py
   ```
   - Produces `569/scene_buffers.bin` (9.9 MB) and `569/scene_data.json` (200 submeshes with `pos`, `uv0`, `uv2`, `col`, `idx`, and `lightmapST`).

4. **Copy the Skybox Texture**:
   Copy `561/PGD_11Sky01_D.png` to `569/PGD_11Sky01_D.png`.

---

## 4. Step 3 — Export 5v5 Lane Towers & Base Crystals (`bin/Data/`)

> **Important:** Do **not** call `UnityPy.load(bin_data_folder)` on the entire `bin/Data/` directory at once—it will fail with `OSError: [Errno 24] Too many open files`. Always iterate files one by one, skipping `.resS`, `.resource`, and `.split*` files.

Run `export_towers.py` for the lane towers, and export the high-detail 5v5 Base Crystals (`PGD_M_*Crystal01_Idle` + 512×512 textures) into `569/towers/`:

| Asset Role | Unity Mesh Name | Unity Texture Name (512×512) | Output Files in `569/towers/` |
| :--- | :--- | :--- | :--- |
| **Blue Lane Tower** | `PVP_M_NEWButcherTower_01_High` | `PVP_M_NEWButcherStation_01_D` | `blue_tower.obj`, `blue_tower.png` |
| **Red Lane Tower** | `PVP_M_NEWButcherTower_02_High` | `PVP_M_NEWButcherStation_02_D` | `red_tower.obj`, `red_tower.png` |
| **Blue Base Crystal** | `PGD_M_BlueCrystal01_Idle` (`2ff96aa372172db4eb9b40523c8d40b9`) | `PGD_M_BlueCrystal01_D` (`31c1f85e4e307f24c9566c56b84eff6e`) | `blue_base.obj`, `blue_base.png` |
| **Red Base Crystal** | `PGD_M_RedCrystal01_Idle` (`a1eca78211a110745bd542f10e1ba231`) | `PGD_M_RedCrystal01_D` (`58b9f6a3e5f4ebf4080e2e2ad0ceba2c`) | `red_base.obj`, `red_base.png` |

> **Pitfall:** Textures named `kn_BlueTower_5v5`, `kn_RedTower_5v5`, `kn_Blue_Base`, and `kn_Red_Base_5v5` are 100×100 2D minimap/UI icons, not 3D model textures. Also note that `red_base.obj` is Z-up and requires `rotateX(-Math.PI / 2)` when loaded in Three.js.

---

## 5. Step 4 — Launch & Use the Three.js Map Viewer

Serve the `569/` directory over HTTP (ES modules and `fetch()` require HTTP rather than `file://`):

```powershell
cd C:\Users\VICTUS\Documents\AOV-Decompiled\Experiment\extracted_assets\scenes\aov_1.17.2.1\569
python -m http.server 8000
```

Open `http://localhost:8000` in your browser.

### Viewer Controls (`index.html`)
- **Atmosphere & Lighting**: Adjust `Fog Density`, `Sun / Lightmap`, `Ambient`, `Exposure`, `Skybox Bright`, and `Fog / Sky` color; toggle `Show Skybox`, `Use Lightmap`, and `Shadows` (`2048×2048` `PCFSoftShadowMap`).
- **Fog of War (FoW)**: Toggle `Fog of War` and adjust `FoW Darkness`. **Shift + Click** anywhere on the map to move the interactive ward (#17).
- **Manual Tower Positioning**:
  - Check **Move Towers (Drag)**, then click and drag any lane tower or base crystal to reposition it on the ground plane.
  - Click **Save Config** to persist all tower positions, sliders, toggles, ward position, and camera view in `localStorage` (`aov569_saved_config`) across page reloads.
  - Click **Reset Towers** to restore default coordinates, or **Copy Coords** to copy the tower `{ id: [x, z] }` JSON to your clipboard.
- **Coordinate Picker**: **Alt + Click** anywhere on the map to print `(x, z)` in the HUD status bar.
- **Export**: **Save PNG** captures a high-res screenshot; **Export .GLB** exports the assembled 3D scene as a single binary `.glb` file.

---

## 6. Key Technical Fixes Built Into `index.html`

1. **Vertex Colors Disabled (`vertexColors: false`)**: AoV stores terrain splatmap blend weights—not RGB lighting—in vertex colors; enabling `vertexColors` darkens the ground.
2. **Recomputed Vertex Normals (`geom.computeVertexNormals()`)**: Raw exported normals from the legacy `Mesh` buffer are inverted/unreliable for Three.js `MeshLambertMaterial`.
3. **Diagonal Symmetry for Missing Right-Side Walls & Edges**: `569.dat` omits several outer walls/edges on the right side of the map. `index.html` mirrors them across the diagonal `x = -z` (`(x, y, z) -> (-z, y, -x)`), flips triangle index winding (because the reflection matrix has determinant `-1`), and recomputes normals for:
   - `PropsWall01/02/03/05/06/07/08`
   - `OutSide_B_01` – `OutSide_B_05`
   - `SideTerrain_B_01`, `SideTerrain_R_01`, `SideRock_R_01`, `SideRock_R_02`
   - `WildBlock_01` – `WildBlock_06`
4. **Base Crystal Emissive Boost**: `MeshLambertMaterial` uses `emissiveMap` + `emissiveIntensity: 0.25` on the base crystals (and `0.15` on lane towers) so crystal details stay vibrant under directional shadows and Fog of War.
5. **River Z-Fighting & LOD Deduplication**:
   - Skips `pgd_p_13propsground02_258533916` (whose multi-splat material `PGD_13PropsGround01` maps `PGD_13Props_02_D.png` props atlas as `_Splat0` over the river) and duplicate Low/Mid LODs (`decal_*_low`, `basefloor_03_low`, `grass_low_*`, `grass_mid_*`).
   - Raises `pgd_p_13propsground02_low` (`PGD_13Water_01_D`) to `Y = 0.004` so the river water sits cleanly above `Y = 0` terrain.
   - Preserves `PGD_P_13PropsGround01_Low` (the center mid-lane bridge) and `PGD_P_13Grass_MID_NG_01` (the unique farm-lane corner bush cluster).

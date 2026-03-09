# Offline Map Data Layout

The app now reads all map styles from local files under `public/offline`.

## Required paths

### Raster imagery (PNG tiles)
- `/offline/imagery/base/{z}/{x}/{y}.png`
- `/offline/imagery/darker/{z}/{x}/{y}.png`
- `/offline/imagery/winter/{z}/{x}/{y}.png`
- `/offline/imagery/light/{z}/{x}/{y}.png`
- `/offline/imagery/street/{z}/{x}/{y}.png`
- `/offline/imagery/satellite/{z}/{x}/{y}.png`

### Terrain (quantized-mesh)
- `/offline/terrain/world/layer.json`
- plus terrain tile files referenced by `layer.json`

### 3D Tiles
- Photorealistic style: `/offline/tilesets/photorealistic/tileset.json`
- 3D Tile mesh style: `/offline/tilesets/mesh/tileset.json`
- 3D Obstruction style: `/offline/tilesets/buildings/tileset.json`

## Style -> source mapping

- `Darker` -> `imagery/darker`
- `Winter` -> `imagery/winter`
- `Base` -> `imagery/base`
- `Light` -> `imagery/light`
- `Street` -> `imagery/street`
- `Satellite` -> `imagery/satellite`
- `3D Terrain` -> `imagery/satellite` + `terrain/world`
- `Photorealistic` -> `imagery/base` + `tilesets/photorealistic`
- `3D Tile mesh` -> `imagery/base` + `tilesets/mesh`
- `3D Obstruction` -> `imagery/satellite` + `terrain/world` + `tilesets/buildings`

If a dataset is missing, the app shows a warning and falls back to non-crashing defaults.

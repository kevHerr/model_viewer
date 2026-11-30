# Model Viewer

A browser-based Three.js viewer for inspecting local 3D models.

## Run locally

From the `model_viewer` project root:

```sh
npm run dev
```

Open the local URL printed by Vite. Create a production build with `npm run build`;
Vite writes the generated site to `dist/`. Edit the source `index.html`, not the
generated `dist/index.html`.

## Deploy with Docker Compose and Caddy

From the `model_viewer` project root, create a `.env` file containing your public
hostname (without a scheme or path):

```env
DOMAIN=viewer.example.com
```

Point that hostname's DNS record to the VPS. Allow inbound TCP ports 80 and 443
and UDP port 443 in both the VPS firewall and provider firewall. Then start the
viewer and Caddy:

```sh
docker compose up -d --build
```

Caddy obtains and renews the HTTPS certificate automatically. Open
`https://viewer.example.com` (using the hostname set in `.env`). To inspect
Caddy's startup or certificate logs, run `docker compose logs -f caddy`.
The app is only exposed through Caddy; its port is not published directly to
the host.

## Project structure

- `index.html` contains the viewer's page structure.
- `src/css/main.css` contains the viewer styles.
- `src/js/main.js` contains the viewer behavior and Three.js setup.
- `data/army-painter.json` contains the paint color reference data.

## Import models

Choose a file or drop it into the upload area. Supported formats are OBJ, STL,
PLY, GLTF, GLB, FBX, and 3DS. When a model references separate materials,
textures, or buffers, select those companion files at the same time as the
model. OBJ material files (`.mtl`) are used when selected with the OBJ and
matching filenames.

Use the Move and Rotate tools in the viewport to show the model gizmo, then
drag its colored handles to transform the model. The adjacent reset button
restores its original transform. Drag on the empty viewport to orbit, scroll
to zoom, and right-drag to pan; the camera reset button reframes the model.

Choose **Paint**, pick a color and brush size, then left-click and drag over
the model to paint. Adjust **Edge hardness** to control how soft or sharp the
brush edge is, **Color contrast** to reduce or strengthen contrast in the
selected color (100% leaves it unchanged), and **Opacity** to control how much
the paint covers the model. Choose **Tint** to blend a new color over the
surface at the selected tint strength, **Dry brush** for broken, speckled
coverage, or **Wash** for soft-edged translucent layers. A cursor ring previews
the brush size; increase edge protection to keep strokes from projecting
across sharp surface changes. The color harmony swatches offer complementary,
analogous, triadic, and monochromatic choices based on the color picker. Choosing
a swatch changes the brush color without replacing the palette; changing the
picker regenerates it. The closest three Army Painter colors are matched by
perceptual color distance; select a result to inspect all fields from the
reference data file. Use the **Reference image** panel in the sidebar to load a
raster image, open its larger preview, and click a pixel; its color becomes the
brush color and refreshes the harmony palette and Army Painter matches. The
large preview closes after sampling while the sidebar thumbnail stays loaded.
In Paint mode, the Army Painter range filter defaults to **All ranges**; choose
a range to show the three closest paints from that range only.
While painting,
right-drag to orbit and middle-drag to pan; scroll to zoom. Undo removes the
last stroke; Clear paint removes all paint from the current model. Painting
uses surface decals, so UV coordinates are not required. Paint is temporary
and is cleared when you load another model.

Use **Add light** to create a point light. Select lights in the lighting panel,
then drag the gizmo or edit its X/Y/Z position, intensity, and color. Choose
**Model** to return the gizmo to the model, or remove a selected light from the
scene. **Default lights: On/Off** toggles the viewer's built-in lighting
without changing any added point lights.

## Performance monitor

Choose **Monitor** in the viewport toolbar to see frame rate, frame interval,
renderer CPU submission time, draw calls, triangle counts, geometry/texture
counts, and paint sample timings. JavaScript heap usage is shown only in
browsers that expose it; page scripts cannot read GPU memory or total
browser-process memory. Static model meshes build a BVH for faster picking,
and paint samples are coalesced and batched to limit raycasts and draw calls.

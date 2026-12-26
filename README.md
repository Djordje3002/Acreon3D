<h1 align="center">Acreon</h1>

<p align="center">Run a nine-field farm in miniature. Irrigate one plot, compare yields at night and follow the harvest trucks.</p>

<p align="center"><a href="https://djordje3002.github.io/Acreon3D/"><strong>Explore the farm ↗</strong></a> &nbsp; · &nbsp; Three.js · Instanced geometry · Simulation</p>

[![Daylight view of the Acreon farm with five crops, storage silos, barns, a pond and wind turbines](overview.jpg)](https://djordje3002.github.io/Acreon3D/)

## A decision you can see

At Willow Creek Farm, start the pump on **F04**. Watch the spray above the crop and the moisture reading beside it. The pump cuts out at 75%. Across the simulated 1,240 hectares, the dashboard weights each field by area when it calculates average yield.

## A quick tour

1. Choose **Yield**, then switch on night lighting with the moon button. The height of each column represents estimated tonnes per hectare. Switch to **Orbit** for a rotating view.
2. Open **Irrigation** and choose **F04** at Willow Creek Farm in 2026. Start irrigation. Water particles appear above the crop and its moisture reading rises. The pump stops at 75%.
3. Try **Logistics** in **2D map** mode. Follow two trucks and a tractor along their marked routes. Each progress bar records one circuit.
4. In **Contracts**, adjust the portion of the harvest sold forward. Compare committed tonnes, open tonnes and the cash value at the simulated price.
5. Choose another farm or growing season to reset the scenario and compare figures. Use a CSV button to keep a snapshot of field data.

![Illuminated three-dimensional yield columns above the farm at night](yield.jpg)

## Layers and controls

| Layer | What you can do |
| --- | --- |
| Overview | Inspect the harvest forecast, field health breakdown and low-moisture alerts. |
| Yield | Compare the field ranking with animated columns. The top-down map uses numeric labels. |
| Crop health | Locate plots marked healthy, monitor or at risk. Select one for a closer look. |
| Irrigation | Check soil moisture, start or stop the shared pump and see the sprinkler animation. |
| Logistics | Watch route progress, pause the simulation and inspect the road layout. |
| Contracts | Test a forward sale without sending an order or saving financial data. |

- **Camera** — Drag to rotate and tilt. Shift-drag to pan. Drag the top-down map to move it. Scroll over the canvas or use the zoom controls.
- **Navigation** — Choose a plot on the map or open the field directory. The crosshair resets framing. The compass faces north. Escape clears a selection or exits the expanded view.
- **Keyboard** — Tab and Enter operate the controls. Focus the canvas to use the left and right arrows and the plus and minus keys.
- **Exports** — The camera saves the current 3D scene as a JPEG without interface labels. The CSV contains crop, area, yield, health and moisture for all nine fields.
- **Motion** — The pause button stops vehicle, turbine, drone and irrigation time. The app starts paused when the system requests reduced motion.

## Running locally

Clone the repository and open `index.html` in a modern browser with WebGL 2 enabled. All scripts and artwork are local. No API keys, package install or build step are needed.

```sh
git clone https://github.com/Djordje3002/Acreon3D.git
cd Acreon3D
python3 -m http.server 8080
```

The optional server makes the site available at [localhost:8080](http://localhost:8080). GitHub Pages serves the root of the `main` branch.

## Rendering and data

The farm uses a Three.js orthographic camera. A seeded generator places the plants, trees and pond stones. Instanced meshes batch repeated geometry. Moving vehicles sample closed Catmull–Rom curves by distance. HTML field markers are projected from world coordinates each frame, so the labels follow each plot as the camera moves.

Estimated harvest is the sum of field area multiplied by field yield. Average yield is area-weighted. The contract calculator applies the selected percentage to the unrounded harvest before multiplying by the simulated price. Health and soil moisture are independent indicators. A watering session changes moisture only.

Both farms use the same illustrative terrain. Field dimensions are schematic. The weather, prices, trend line, year-over-year comparisons, health readings and routes are fictional. State is held in memory and resets on reload. This demo has no external telemetry, connected machinery or trading backend.

| File | Role |
| --- | --- |
| `index.html` | Dashboard structure, accessible navigation and canvas |
| `farm.js` | Procedural geometry, lighting, camera, field picking, animated layers and JPEG export |
| `app.js` | Scenario data, calculations, panels, controls, irrigation timer and CSV export |
| `style.css` | Responsive layout, visual states and reduced-motion rules |
| `mark.svg` | Original Acreon mark |
| `overview.jpg`, `yield.jpg` | In-app renders from the map export tool |
| `three.min.js` | Bundled Three.js r188, distributed under the [MIT license](THREE-LICENSE.txt) |

[Explore the farm ↗](https://djordje3002.github.io/Acreon3D/) · [More interactive projects](https://github.com/Djordje3002#03--creative-development--3d)

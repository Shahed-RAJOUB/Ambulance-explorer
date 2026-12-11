# Ambulance Explorer – Interactive 3D Gaussian Splatting Guide

**Ambulance Explorer** is an interactive 3D web application built with **Babylon.js** and **Vite** that uses **3D Gaussian Splatting (`.splat`)** to let paramedics, trainees, and instructors step inside a real scanned ambulance, explore onboard medical equipment in 3D, and manage interactive shift checklists.

![Ambulance Explorer Landing Screen](./public/assets/tools/landing.png)

---

## Visual Walkthrough

### Ambulance Interior & Equipment Hotspots

Once inside the ambulance, interactive red-and-white hotspot markers are anchored directly to equipment positions in 3D space (monitor, extraction unit, pediatric bag, oxygen cylinder, and emergency backpack). Markers dynamically scale with distance, dim when occluded behind surfaces, and open the corresponding equipment inspector when clicked.

![Ambulance Interior with Hotspots](./public/assets/tools/ambulance.png)

### Interactive 3D Equipment Popups

Clicking any hotspot smoothly flies the camera toward that item and opens a split modal with a dedicated, interactive **3D Gaussian Splat viewer** on the left and **equipment details & shift checklists** on the right:

| Patient Monitor (Corpuls) | Extraction Unit |
|---|---|
| ![Patient monitor (Corpuls)](./public/assets/tools/corpulus.png) | ![Extraction unit](./public/assets/tools/extraction_unit.png) |
| Multi-parameter monitor / defibrillator (ECG, SpO₂, NIBP) with dedicated 3D scan preview. | Portable electric extraction/suction unit for airway clearance with battery, tubing, and vacuum shift checks. |

| Pediatric Bag (Kids Bag) | Oxygen (O₂) |
|---|---|
| ![Pediatric bag (Kids bag)](./public/assets/tools/delivery_emergency_bag.png) | ![Oxygen (O₂)](./public/assets/tools/exygen.png) |
| Open pediatric emergency bag showing interior compartments, airway/BVM supplies, and expiry checks. | Portable oxygen cylinder & regulator scan with pressure (> 100 bar), flowmeter, and mask checklists. |

| Emergency Backpack (Big Bag) |
|---|
| ![Emergency backpack (Big bag)](./public/assets/tools/emergency_bag.png) |
| Primary trauma and resuscitation backpack opened to inspect interior pouches, seal, airway gear, and IV/trauma kits. |

---

## How the App Works

1. **Landing & Scene Loading:**  
   On startup, the app initializes a Babylon.js WebGL scene (`src/scene/ambulanceScene.js`) and streams the ambulance `.splat` scan (`public/assets/ambulance/ambulance_new.splat`) while displaying a progress bar on the landing overlay. During loading, the splat loader (`src/scene/splatLoader.js`) automatically filters out near-invisible dust (`alpha < 12`) and oversized outlier floaters (`scale > 15× median`) so the scene renders smoothly without overloading the GPU.
2. **Cinematic Entry ("Step inside"):**  
   Before entering, the camera gently sways outside the ambulance. Clicking **Step inside** plays a smooth 2-second fly-in transition into the interior, attaches full interactive camera controls, reveals the top toolbar, and displays the 3D hotspot markers.
3. **3D Interior Navigation:**  
   - **Rotate / Look around:** Left-click and drag anywhere on the canvas.
   - **Pan:** Right-click drag (or `Ctrl` + drag / two-finger drag).
   - **Zoom & Close-up Dolly:** Scroll the mouse wheel (or pinch on touchpads). When zooming in close to the orbit target, scrolling smoothly glides the camera target forward along your view direction so you never hit an invisible wall in mid-air.
   - **Reset View:** Click the reset button (`↺`) in the top toolbar to smoothly animate back to the default interior camera view.
4. **3D Hotspot Projection & Equipment List:**  
   - `HotspotManager` (`src/hotspots/hotspotManager.js`) projects every hotspot's 3D world position `[x, y, z]` onto screen coordinates every frame, showing title and checklist progress (`done/total`) on hover and marking completed equipment green.
   - Click the **Equipment list** button (`☰`) in the top toolbar to open the slide-out inventory drawer, view checklist progress bars across all equipment, and jump straight to any hotspot with one click.
5. **Popup 3D Equipment Viewer (`ToolViewer`):**  
   - Opening a hotspot focuses the main camera on it, pauses the main scene render loop once the camera settles (freeing GPU resources), and launches a dedicated transparent Babylon.js viewer (`src/popup/toolViewer.js`) for the equipment's `.splat` scan.
   - Inside the preview pane, the equipment gently auto-rotates when idle; you can **drag to rotate** and **scroll to zoom** closely into compartments, gauges, and cables.
   - Closing the modal (`Done`, `✕`, clicking outside the modal, or pressing `Esc`) immediately disposes the popup's WebGL context and resumes the main ambulance scene.

---

## View Mode vs. Edit Mode

Use the **View / Edit** pill switch in the top-right toolbar at any time to toggle between normal inspection and authoring.

### View Mode (Default)

Designed for daily shift checks, onboarding, and exploration:
- Explore the ambulance interior freely and click hotspots (in 3D or via the **Equipment** sidebar) to inspect equipment.
- Read equipment descriptions and rotate/zoom the 3D tool scan.
- **Tick/untick checklist items** to complete shift checks. Progress bars update live inside the modal, on the hotspot marker, and in the Equipment inventory drawer, and every change is automatically saved to `localStorage`.
- Titles, descriptions, hotspot positions, and checklist structure remain read-only so nothing is modified accidentally.

### Edit Mode

Designed for configuring the ambulance layout, adding new equipment scans, and authoring checklists. When you switch to **Edit**, a pulsing banner appears at the bottom of the screen (*"Edit mode – click anywhere in the ambulance to place a hotspot"*):

- **Place a New Hotspot:**  
  Perform a quick click (without dragging) anywhere on a wall, shelf, bag, or device inside the ambulance. A cone ray-cast (`pickSplatPoint`) snaps the hotspot directly onto the nearest Gaussian splat surface (with an interior fallback box if no splats are hit) and immediately opens the new hotspot modal with the title field focused.
- **Edit Title & Description:**  
  Click directly into the modal header title or the **Details** textarea to rename the hotspot or write usage notes, storage locations, and inspection instructions. Changes save automatically on every keystroke and update the *"Updated …"* timestamp.
- **Assign or Flip the 3D Equipment Model:**  
  In Edit mode, extra model controls appear beneath the 3D preview canvas:
  - **Model Dropdown:** Pick any preconfigured scan from `CONFIG.tools` (Corpuls Monitor, Extraction Unit, Kids Bag, Oxygen, Big Bag) or choose **Custom URL…** to load any `.splat`, `.ply`, `.spz`, `.sog`, `.glb`, or SuperSplat `.html` file by URL/path.
  - **`⇅ Flip` Button:** Flips the loaded splat 180° vertically (useful for raw Gaussian splat exports that arrive upside down) and saves the preference per hotspot.
- **Create & Edit Checklists:**  
  - Click **`+ Add checklist`** to add a new checklist group (e.g., *"Shift check"*, *"Weekly maintenance"*).
  - Click any checklist title or item text to edit it inline.
  - Click **`+ Add item`** or press **`Enter`** while typing an item to immediately insert and focus the next item.
  - Press **`Backspace`** on an empty item (or click its `✕` button) to remove it, or click the trash icon (`🗑`) to delete an entire checklist.
- **Move an Existing Hotspot:**  
  Open a hotspot in Edit mode and click **`Move hotspot`** in the modal footer. The modal closes and the bottom banner prompts you to click the new 3D position in the ambulance (or click **Cancel** to keep the current location).
- **Delete a Hotspot:**  
  Open a hotspot in Edit mode and click **`Delete`** in the modal footer (prompts for confirmation before removing).

---

## Saving, Exporting & Importing (`hotspots.json`)

- **Automatic Local Persistence:** All hotspots, 3D positions, model selections, flip states, and checklist ticks are automatically stored in browser `localStorage` under `CONFIG.storageKey` (`"ambulance-explorer:v3"`). If new default equipment items are added in `src/store/store.js`, they are merged in automatically without wiping your saved edits.
- **Export (`↑` icon in toolbar):** Downloads your full hotspot & checklist configuration as `hotspots.json`.
- **Import (`↓` icon in toolbar):** Loads a `hotspots.json` file to restore a saved layout or share a customized ambulance setup across machines/browsers.

---

## Controls Quick Reference

| Action | Control |
|---|---|
| Orbit / Look around | Left-click + drag |
| Pan camera | Right-click + drag (or `Ctrl` + drag) |
| Zoom in / out (with close-up dolly) | Mouse wheel / touchpad pinch |
| Inspect equipment | Click a 3D hotspot marker or select it in the **Equipment** (`☰`) drawer |
| Rotate / zoom 3D tool in popup | Drag / scroll inside the left preview pane |
| Close popup | `Done` button, `✕`, click backdrop, or press `Esc` |
| Place new hotspot *(Edit mode)* | Quick click on any 3D surface inside the ambulance |
| Add / remove checklist item *(Edit mode)* | `Enter` to add next item · `Backspace` on empty item to delete |

---

## Equipment & Assets (`public/assets/ambulance/`)

All scene and equipment scans are configured in [`src/config.js`](src/config.js) and seeded in [`src/store/store.js`](src/store/store.js):

| Asset | File Path | Configured in `src/config.js` |
|---|---|---|
| Ambulance interior scan | `public/assets/ambulance/ambulance_new.splat` | `ambulanceModel: "/assets/ambulance/ambulance_new.splat"` |
| Patient monitor (Corpuls) | `public/assets/ambulance/edited_corpulus_splat.splat` | `Corpuls Monitor (Splat)` (`corpulsTransform`) |
| Extraction unit | `public/assets/ambulance/extraction_unit.splat` | `Extraction Unit (Splat)` (`extractionUnitTransform`) |
| Pediatric bag (Kids bag) | `public/assets/ambulance/kids_bag.splat` | `Kids Bag (Splat)` (`kidsBagTransform`) |
| Oxygen (O₂) | `public/assets/ambulance/oxygen.splat` | `Oxygen (Splat)` (`oxygenTransform`) |
| Emergency backpack (Big bag) | `public/assets/ambulance/big_bag.splat` | `Big Bag (Splat)` (`bigBagTransform`) |

### Adding Your Own Equipment Scan

1. Place your `.splat` (or `.ply` / `.sog` / `.spz` / `.glb`) file inside `public/assets/ambulance/`.
2. Add an entry to `CONFIG.tools` (and an optional transform object with `position`, `rotationDeg`, and `scale`) in [`src/config.js`](src/config.js).
3. Optionally add a default hotspot to `seed()` in [`src/store/store.js`](src/store/store.js), or place it visually inside the app using **Edit** mode.

---

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## Project Structure

- `index.html` – App shell (canvas, landing overlay, toolbar, inventory drawer, edit banner, modal root, toasts)
- `src/config.js` – Asset paths, scene & per-tool transforms, interior dimensions, and tool catalog
- `src/main.js` – App initialization, View/Edit mode switching, hotspot placement/repositioning, and export/import wiring
- `src/scene/ambulanceScene.js` – Main Babylon.js WebGL scene, orbit/dolly camera controls, and cone-based splat ray-picking
- `src/scene/splatLoader.js` – `.splat` / `.ply` / `.sog` / SuperSplat `.html` loader with automatic floater/alpha pruning and robust percentile bounds
- `src/hotspots/hotspotManager.js` – 3D-to-2D projected hotspot markers with distance scaling and occlusion dimming
- `src/popup/popup.js` & `src/popup/toolViewer.js` – Hotspot modal UI, editable checklists, and standalone 3D equipment viewer
- `src/store/store.js` – Hotspot data model, default seeded equipment, `localStorage` persistence, and JSON import/export
- `public/assets/ambulance/` – 3D Gaussian Splat scans for the ambulance interior and medical equipment
- `public/assets/tools/` – Documentation screenshots displayed in this README

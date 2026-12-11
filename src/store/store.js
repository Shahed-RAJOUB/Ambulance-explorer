import { uid } from "../utils.js";

const DEFAULT_TOOL_SPLAT = "/assets/ambulance/edited_corpulus_splat.splat";
const EXTRACTION_UNIT_SPLAT = "/assets/ambulance/extraction_unit.splat";
const KIDS_BAG_SPLAT = "/assets/ambulance/kids_bag.splat";
const OXYGEN_SPLAT = "/assets/ambulance/oxygen.splat";
const BIG_BAG_SPLAT = "/assets/ambulance/big_bag.splat";

/**
 * Hotspot data model:
 * {
 *   id, position: [x,y,z], title, description,
 *   toolModel: "/assets/ambulance/edited_corpulus_splat.splat", toolFlip: false,
 *   checklists: [{ id, name, items: [{ id, text, checked }] }],
 *   updatedAt
 * }
 */

const seed = () => [
  {
    id: "hs_corpuls",
    position: [1.1, -25.5, 1],
    title: "Patient monitor (Corpuls)",
    description: "Multi-parameter monitor / defibrillator (ECG, SpO₂, NIBP). Check before every shift.",
    toolModel: DEFAULT_TOOL_SPLAT,
    toolFlip: true,
    checklists: [
      {
        id: uid("cl"),
        name: "Shift check",
        items: [
          { id: uid("it"), text: "Battery charged (> 80%)", checked: true },
          { id: uid("it"), text: "ECG cables complete", checked: false },
          { id: uid("it"), text: "SpO₂ sensor tested", checked: false },
        ],
      },
    ],
    updatedAt: Date.now(),
  },
  {
    id: "hs_extraction_unit",
    position: [1.1, -27.2, 1],
    title: "Extraction unit",
    description: "Portable electric extraction/suction unit for airway clearance. Check vacuum pressure, canister, and battery before every shift.",
    toolModel: EXTRACTION_UNIT_SPLAT,
    toolFlip: true,
    checklists: [
      {
        id: uid("cl"),
        name: "Shift check",
        items: [
          { id: uid("it"), text: "Battery charged (> 80%)", checked: false },
          { id: uid("it"), text: "Suction tubing & catheters stocked", checked: false },
          { id: uid("it"), text: "Vacuum suction test passed", checked: false },
        ],
      },
    ],
    updatedAt: Date.now(),
  },
  {
    id: "hs_kids_bag",
    position: [0.2, -33.1, -0.8],
    title: "Pediatric bag (Kids bag)",
    description: "Pediatric emergency backpack with child-sized airway, ventilation, and IV supplies. Check before every shift.",
    toolModel: KIDS_BAG_SPLAT,
    toolFlip: true,
    checklists: [
      {
        id: uid("cl"),
        name: "Shift check",
        items: [
          { id: uid("it"), text: "Seal intact / bag complete", checked: false },
          { id: uid("it"), text: "Pediatric airway & BVM masks stocked", checked: false },
          { id: uid("it"), text: "Medication expiry dates valid", checked: false },
        ],
      },
    ],
    updatedAt: Date.now(),
  },
  {
    id: "hs_oxygen",
    position: [0.7, -33.1, -1.1],
    title: "Oxygen (O₂)",
    description: "Portable oxygen cylinder and regulator for patient oxygenation. Check fill level and masks before every shift.",
    toolModel: OXYGEN_SPLAT,
    toolFlip: true,
    checklists: [
      {
        id: uid("cl"),
        name: "Shift check",
        items: [
          { id: uid("it"), text: "Cylinder pressure adequate (> 100 bar)", checked: false },
          { id: uid("it"), text: "Regulator & flowmeter tested", checked: false },
          { id: uid("it"), text: "Oxygen masks & nasal cannulas stocked", checked: false },
        ],
      },
    ],
    updatedAt: Date.now(),
  },
  {
    id: "hs_big_bag",
    position: [1.1, -33.1, -1.4],
    title: "Emergency backpack (Big bag)",
    description: "Primary trauma and resuscitation backpack for first-response care. Check seal, airway, and IV/trauma supplies before every shift.",
    toolModel: BIG_BAG_SPLAT,
    toolFlip: true,
    checklists: [
      {
        id: uid("cl"),
        name: "Shift check",
        items: [
          { id: uid("it"), text: "Seal intact / bag complete", checked: false },
          { id: uid("it"), text: "Airway & ventilation gear stocked", checked: false },
          { id: uid("it"), text: "Trauma dressings & IV kit complete", checked: false },
        ],
      },
    ],
    updatedAt: Date.now(),
  },
];

function getSeedSignature(items) {
  return JSON.stringify(
    items.map((h) => ({
      position: h.position,
      title: h.title,
      description: h.description,
      toolModel: h.toolModel,
      toolFlip: h.toolFlip,
    }))
  );
}

export class Store {
  constructor(storageKey) {
    this.key = storageKey;
    this.listeners = new Set();
    const seeded = seed();
    this.seedSignature = getSeedSignature(seeded);
    this.hotspots = this._load(seeded) ?? seeded;
    this._save();
  }

  _load(seeded) {
    try {
      const raw = localStorage.getItem(this.key);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!Array.isArray(data.hotspots) || !data.hotspots.length) return null;

      const list = data.hotspots;

      // Migrate renamed Absaugeinheit hotspot/asset -> extraction_unit while preserving edits
      for (const hs of list) {
        if (hs.id === "hs_absaugeinheit") {
          hs.id = "hs_extraction_unit";
          if (hs.title === "Suction unit (Absaugeinheit)") hs.title = "Extraction unit";
        }
        if (hs.toolModel?.toLowerCase().includes("absaugeinheit")) {
          hs.toolModel = EXTRACTION_UNIT_SPLAT;
        }
        if (!hs.toolModel || hs.toolModel.endsWith(".ply") || hs.toolModel.endsWith(".html")) {
          hs.toolModel = DEFAULT_TOOL_SPLAT;
        }
      }

      // When new seeded hotspots are added in code, append missing ones without wiping existing edits
      if (data.seedSignature !== this.seedSignature) {
        const existingIds = new Set(list.map((h) => h.id));
        for (const item of seeded) {
          if (!existingIds.has(item.id)) list.push(item);
        }
      }

      return list;
    } catch {
      return null;
    }
  }

  _save() {
    localStorage.setItem(
      this.key,
      JSON.stringify({
        version: 1,
        seedSignature: this.seedSignature,
        hotspots: this.hotspots,
      })
    );
  }

  _emit(reason) {
    this._save();
    for (const fn of this.listeners) fn(this.hotspots, reason);
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  get(id) {
    return this.hotspots.find((h) => h.id === id);
  }

  add(position) {
    const hs = {
      id: uid("hs"),
      position,
      title: "Patient monitor (Corpuls)",
      description: "",
      toolModel: DEFAULT_TOOL_SPLAT,
      toolFlip: false,
      checklists: [{ id: uid("cl"), name: "Checklist", items: [] }],
      updatedAt: Date.now(),
    };
    this.hotspots.push(hs);
    this._emit("add");
    return hs;
  }

  /** Mutate a hotspot in place via callback, then persist + notify. */
  mutate(id, fn, reason = "update") {
    const hs = this.get(id);
    if (!hs) return;
    fn(hs);
    hs.updatedAt = Date.now();
    this._emit(reason);
  }

  remove(id) {
    this.hotspots = this.hotspots.filter((h) => h.id !== id);
    this._emit("remove");
  }

  exportJSON() {
    return JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), hotspots: this.hotspots }, null, 2);
  }

  importJSON(text) {
    const data = JSON.parse(text);
    const list = Array.isArray(data) ? data : data.hotspots;
    if (!Array.isArray(list)) throw new Error("No 'hotspots' array found");
    for (const hs of list) {
      if (!Array.isArray(hs.position) || hs.position.length !== 3) throw new Error("Invalid hotspot position");
      hs.id ??= uid("hs");
      hs.toolModel ||= DEFAULT_TOOL_SPLAT;
      hs.checklists ??= [];
    }
    this.hotspots = list;
    this._emit("import");
  }
}

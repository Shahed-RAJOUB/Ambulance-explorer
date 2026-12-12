/**
 * Central configuration – this is the file you edit to plug in your own assets.
 * Files placed in /public are served from the site root, e.g.
 *   public/assets/ambulance/ambulance_edited.splat  ->  "/assets/ambulance/ambulance_edited.splat"
 */
export const CONFIG = {
  /**
   * Ambulance interior scan (.splat).
   */
  ambulanceModel: "/assets/ambulance/ambulance_new.splat",

  /**
   * Transform applied to the loaded ambulance model so it fits the interior box below.
   * Note: ambulance_new.splat is ~35x larger in raw coordinates than ambulance_edited.splat,
   * so scale ~0.15 matches the old scale: 5.5 and avoids massive GPU splat overdraw.
   */
  ambulanceTransform: {
    position: [0.078, -30, -0.001],
    rotationDeg: [180, 0, 180],
    scale: 0.15,
  },

  corpulsTransform: {
    position: [0, 0, 0],
    rotationDeg: [0, 0, 180],
    scale: 1,
  },

  extractionUnitTransform: {
    position: [0, 0, 0],
    rotationDeg: [0, 0, 180],
    scale: 1,
  },

  kidsBagTransform: {
    position: [0, 0, 0],
    rotationDeg: [0, 0, 180],
    scale: 1,
  },

  oxygenTransform: {
    position: [0, 0, 0],
    rotationDeg: [0, 0, 180],
    scale: 1,
  },

  bigBagTransform: {
    position: [0, 0, 0],
    rotationDeg: [0, 0, 180],
    scale: 1,
  },

  /**
   * Interior dimensions in metres (x = width, y = height, z = length), floor at y = 0.
   * Used as a fallback picking box when a splat is loaded.
   */
  interior: { width: 2.0, height: 1.9, length: 3.6 },

  /** Tool models offered in the popup's dropdown (Edit mode). */
  tools: [
    {
      label: "Corpuls Monitor (Splat)",
      url: "/assets/ambulance/edited_corpulus_splat.splat",
      transformKey: "corpulsTransform",
    },
    {
      label: "Extraction Unit (Splat)",
      url: "/assets/ambulance/extraction_unit.splat",
      transformKey: "extractionUnitTransform",
    },
    {
      label: "Kids Bag (Splat)",
      url: "/assets/ambulance/kids_bag.splat",
      transformKey: "kidsBagTransform",
    },
    {
      label: "Oxygen (Splat)",
      url: "/assets/ambulance/oxygen.splat",
      transformKey: "oxygenTransform",
    },
    {
      label: "Big Bag (Splat)",
      url: "/assets/ambulance/big_bag.splat",
      transformKey: "bigBagTransform",
    },
  ],

  /** localStorage key for hotspots / checklists. */
  storageKey: "ambulance-explorer:v3",

  /**
   * Optional SHA-256 hex digest of an access passcode.
   * Recommended: set the APP_PASSCODE environment variable in AWS Amplify
   * (Settings -> Environment variables) or in a gitignored .env.local file
   * so vite.config.js hashes it at build time without committing any password.
   */
  passcodeHash: "",
};

import { createHash } from "node:crypto";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const rawPasscode = (env.APP_PASSCODE || "").trim();
  const passcodeHash =
    (env.VITE_PASSCODE_HASH || "").trim().toLowerCase() ||
    (rawPasscode ? createHash("sha256").update(rawPasscode).digest("hex") : "");

  return {
    server: { open: true },
    build: { chunkSizeWarningLimit: 8000 },
    define: {
      __APP_PASSCODE_HASH__: JSON.stringify(passcodeHash),
    },
  };
});

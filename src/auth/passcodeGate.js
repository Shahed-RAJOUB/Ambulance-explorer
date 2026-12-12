import { h } from "../utils.js";

const LOCK_SVG =
  '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';

/**
 * Pure-JS SHA-256 fallback for non-HTTPS local network origins where crypto.subtle is unavailable.
 */
function sha256Fallback(message) {
  const bytes = new TextEncoder().encode(message);
  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ];
  const H = [
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ];
  const bitLen = bytes.length * 8;
  const padLen = ((bytes.length + 9 + 63) & ~63);
  const buf = new Uint8Array(padLen);
  buf.set(bytes);
  buf[bytes.length] = 0x80;
  const view = new DataView(buf.buffer);
  view.setUint32(padLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(padLen - 4, bitLen >>> 0, false);

  const W = new Uint32Array(64);
  const rotr = (n, x) => (x >>> n) | (x << (32 - n));

  for (let off = 0; off < padLen; off += 64) {
    for (let i = 0; i < 16; i++) W[i] = view.getUint32(off + i * 4, false);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(7, W[i - 15]) ^ rotr(18, W[i - 15]) ^ (W[i - 15] >>> 3);
      const s1 = rotr(17, W[i - 2]) ^ rotr(19, W[i - 2]) ^ (W[i - 2] >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h0] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h0 + S1 + ch + K[i] + W[i]) >>> 0;
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      h0 = g; g = f; f = e; e = (d + t1) >>> 0;
      d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0; H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0; H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0; H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0; H[7] = (H[7] + h0) >>> 0;
  }
  return H.map((x) => x.toString(16).padStart(8, "0")).join("");
}

async function sha256Hex(text) {
  if (globalThis.crypto?.subtle) {
    const data = new TextEncoder().encode(text);
    const digest = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
  }
  return sha256Fallback(text);
}

/**
 * Blocks app initialization (and 3D asset downloads) behind a passcode screen
 * when a SHA-256 passcode hash is configured.
 */
export function requirePasscode({ expectedHash = "", storageKey = "ambulance-explorer:auth" } = {}) {
  const target = expectedHash.trim().toLowerCase();
  if (!target) return Promise.resolve();

  try {
    if (sessionStorage.getItem(storageKey) === target) return Promise.resolve();
  } catch {
    // Ignore storage access errors in restricted privacy modes
  }

  return new Promise((resolve) => {
    const errorEl = h("p", { class: "passcode-error", role: "alert" });
    const input = h("input", {
      type: "password",
      class: "passcode-input",
      placeholder: "Enter passcode",
      autocomplete: "current-password",
      "aria-label": "Access passcode",
      required: true,
    });
    const toggleBtn = h(
      "button",
      {
        type: "button",
        class: "passcode-toggle",
        "aria-label": "Show passcode",
        onclick: () => {
          const showing = input.type === "text";
          input.type = showing ? "password" : "text";
          toggleBtn.textContent = showing ? "Show" : "Hide";
          toggleBtn.setAttribute("aria-label", showing ? "Show passcode" : "Hide passcode");
          input.focus();
        },
      },
      "Show"
    );
    const submitBtn = h("button", { type: "submit", class: "btn btn-primary passcode-submit" }, "Unlock");

    const card = h(
      "form",
      {
        class: "passcode-card glass",
        onsubmit: async (e) => {
          e.preventDefault();
          const candidate = input.value;
          if (!candidate) return;
          submitBtn.disabled = true;
          errorEl.textContent = "";
          try {
            const hash = await sha256Hex(candidate);
            if (hash === target) {
              try {
                sessionStorage.setItem(storageKey, target);
              } catch {
                // Ignore storage errors
              }
              overlay.classList.add("leaving");
              setTimeout(() => overlay.remove(), 350);
              resolve();
              return;
            }
            errorEl.textContent = "Incorrect passcode. Please try again.";
            card.classList.remove("shake");
            void card.offsetWidth;
            card.classList.add("shake");
            input.select();
          } finally {
            submitBtn.disabled = false;
          }
        },
      },
      h("div", { class: "passcode-icon", innerHTML: LOCK_SVG }),
      h("span", { class: "eyebrow" }, "Protected Access"),
      h("h1", { class: "passcode-title" }, "Ambulance ", h("span", { class: "grad" }, "Explorer")),
      h("p", { class: "passcode-sub" }, "Enter the access passcode to load the interactive 3D ambulance scene."),
      h("div", { class: "passcode-input-wrap" }, input, toggleBtn),
      errorEl,
      submitBtn
    );

    const overlay = h("div", { class: "passcode-gate", role: "dialog", "aria-modal": "true", "aria-label": "Passcode required" }, card);
    document.getElementById("app").append(overlay);
    requestAnimationFrame(() => input.focus());
  });
}

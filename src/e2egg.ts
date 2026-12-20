// becus of this, i realised that gh's secrets are only
// for gh actions (and some others; many but gh pages)
// so
// 👀

async function sha256Hex(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const buffer = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(buffer)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

const PORTAL_E2EGG_HASH = "030f3068c4560c2a701ccf57fc0ee30d51546b95ef75a6307f81fc93e32940eb";
const PHANTOM_E2EGG_HASH = "d8b06e7fd4cfc41f419243599fec408e1208a7886f359484d28210f99add7d58";

export async function isPortalWord(guess: string): Promise<boolean> {
  const normalized = guess.trim().toLowerCase();
  const hash = await sha256Hex(normalized);
  return hash === PORTAL_E2EGG_HASH;
}

export async function isPhantomWord(guess: string): Promise<boolean> {
  const normalized = guess.trim().toLowerCase();
  const hash = await sha256Hex(normalized);
  return hash === PHANTOM_E2EGG_HASH;
}

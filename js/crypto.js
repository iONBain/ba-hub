// Client-side encryption for sensitive card fields (AES-GCM, key from your passphrase via PBKDF2).
// The Sheet only ever stores the encrypted blob. Forget the passphrase = the blob cannot be recovered.
const enc = new TextEncoder(), dec = new TextDecoder();
const b64 = (u8) => btoa(String.fromCharCode(...u8));
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function keyFor(pass, salt) {
  const base = await crypto.subtle.importKey('raw', enc.encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 200000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
export async function encryptJson(pass, obj) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await keyFor(pass, salt), enc.encode(JSON.stringify(obj))));
  return ['v1', b64(salt), b64(iv), b64(ct)].join('.');
}
export async function decryptJson(pass, blob) {
  const [ver, s, i, c] = String(blob).split('.');
  if (ver !== 'v1') throw new Error('Unknown format');
  try {
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(i) }, await keyFor(pass, unb64(s)), unb64(c));
    return JSON.parse(dec.decode(pt));
  } catch { throw new Error('Wrong passphrase'); }
}

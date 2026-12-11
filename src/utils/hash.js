export async function hashPassword(email, password) {
  if (!window.crypto?.subtle) {
    throw new Error("NO_CRYPTO");
  }
  const text = `${email.trim().toLowerCase()}:${password}`;
  const bytes = new TextEncoder().encode(text);
  const digest = await window.crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

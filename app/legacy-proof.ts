// Comprova a posse da lista antiga sem transmitir o conjunto de convites.
export async function legacyProof(links: string[]) {
  const bytes = new TextEncoder().encode([...links].sort().join(","));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

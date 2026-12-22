export const DRAW_NAME_LIMIT = 100;

export function normalizeDrawName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const name = value.trim().replace(/\s+/g, " ").normalize();
  if (
    !name ||
    name.length > DRAW_NAME_LIMIT ||
    name.includes("\0") ||
    !name.isWellFormed()
  )
    return null;
  return name;
}

export function draw(names: string[]) {
  if (names.length < 3 || new Set(names).size !== names.length) {
    throw new Error("São necessários pelo menos três nomes distintos.");
  }
  let order;
  do {
    order = names.slice();
    for (let i = order.length - 1; i > 0; i--) {
      const [random] = crypto.getRandomValues(new Uint32Array(1));
      const j = Math.floor((random / 2 ** 32) * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
  } while (order.some((name, index) => name === names[index]));

  return names.map((name, index) => ({ name, recipient: order[index] }));
}

export function isToken(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      value,
    )
  );
}

export function participants(input: unknown): string[] | null {
  if (
    !Array.isArray(input) ||
    input.length < 3 ||
    !input.every((n) => typeof n === "string")
  )
    return null;
  const names = input.map((n) => n.trim().replace(/\s+/g, " ").normalize());
  if (
    names.some(
      (n) => !n || n.length > 50 || n.includes("\0") || !n.isWellFormed(),
    )
  )
    return null;
  return new Set(names.map((n) => n.toLowerCase())).size === names.length
    ? names
    : null;
}

export function decodeLink(token: string): [string, string] | null {
  try {
    const bytes = Uint8Array.from(atob(token), (c) => c.charCodeAt(0));
    const pair = JSON.parse(new TextDecoder().decode(bytes));
    if (
      Array.isArray(pair) &&
      pair.length === 2 &&
      pair.every((name) => typeof name === "string" && name.trim())
    ) {
      return [pair[0], pair[1]];
    }
  } catch {
    // O fragmento pode estar incompleto ou conter dados inválidos.
  }
  return null;
}

export function validEventDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value))
    return false;
  const date = new Date(value + "T00:00:00Z");
  return (
    Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

export function normalizeGiftValue(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const amount = value.trim().replace(",", ".");
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(amount) || Number(amount) <= 0) return null;
  const [whole, cents = ""] = amount.split(".");
  return Number(whole) + "." + cents.padEnd(2, "0");
}

import type content from "../../server/anniversary.json";
// Type imports are erased. Personal content is fetched only after authentication.
export let anniversary: typeof content;
export async function loadAnniversary(signal?: AbortSignal) {
  const response = await fetch("/api/content", { signal });
  if (!response.ok) throw new Error("Our little world could not be opened.");
  anniversary = await response.json();
}
export const photoUrl = (id: string) =>
  `/api/media?id=${encodeURIComponent(id)}`;

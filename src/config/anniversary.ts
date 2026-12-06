import content from "./content.json";

// Morocco returned to GMT on 2026-09-20 (tzdb 2026c). The absolute releaseAt
// instant avoids outdated browser timezone data interpreting December as UTC+1.
export const anniversary = content;
// A decorative browser gate. This code and all assets are public, not secure.
export const ACCESS_CODE = "07122023";
export const UNLOCK_STORAGE_KEY = "hanouda-unlocked";

const mediaFiles: Record<string, string> = {
  "photo-1": "images/photo-1.webp",
  "photo-2": "images/photo-2.webp",
  "photo-3": "images/photo-3.webp",
  "photo-4": "images/photo-4.webp",
  "photo-5": "images/photo-5.webp",
  "photo-6": "images/photo-6.webp",
  "video-1": "videos/video-1.mp4",
  "video-2": "videos/video-2.mp4",
  "video-3": "videos/video-3.mp4",
  song: "music/blue-love.mp3",
};

export function mediaUrl(id: string) {
  const file = mediaFiles[id];
  if (!file) throw new Error(`Unknown media ID: ${id}`);
  return `${import.meta.env.BASE_URL}${file}`;
}

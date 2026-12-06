import sharp from "sharp";
import { mkdir, copyFile } from "node:fs/promises";
import path from "node:path";
// One-time import of the originals supplied for this project. Originals stay untouched.
const download = path.join(process.env.USERPROFILE, "Downloads");
const images = [
  ["945579306_1483439217310397_9084171600460494255_n.jpg", 90],
  ["944349792_1690870522634532_9055265114554144340_n.jpg", -90],
  ["945605164_1910589646775018_6165675562113607897_n.jpg", 0],
  ["945684708_1857808045638602_2645507569843539660_n.jpg", 0],
  ["945579146_1659791695429308_921133088663159404_n.jpg", 0],
  ["944945915_1172731318628850_1533860064106151669_n.jpg", -90],
];
await mkdir("private", { recursive: true });
for (const [i, [name, rotation]] of images.entries())
  await sharp(path.join(download, name))
    .rotate(rotation)
    .resize({
      width: 1600,
      height: 1800,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: 86 })
    .toFile(`private/photo-${i + 1}.webp`);
const videos = [
  "AQPTJlxgz4t5HjwMQweBkgJ-vxO_ISddPZS_vHbKIvVGS_YS9jtjuZyr7zxzq4_TUP8Wb3oCQjoJwBWBZ1tgXGlP2ne8-FJdlavfPpFC1Q.mp4",
  "AQMCZaQZU8cbaVN5gMiGbDZu4PFVSGizBqM_aG4dga7IGLoeempji7_CB7CpIEi8QbeKH79wqmk6UpA-YwO1Iz_MYHQjwLPLMsB8723W7Q.mp4",
  "AQPTbu6Fj5YUCt0wOP0fmG5JOdGZNIzFBTYkpkK_adXYXDnb62iBSCI4lYyawFCxTqsdxyDzvd0idU4R9W-R1X2iyMZESt8p-f1CLuxVOA.mp4",
];
for (const [i, name] of videos.entries())
  await copyFile(
    path.join(download, "Video", name),
    `private/video-${i + 1}.mp4`,
  );
console.log(
  "Imported six optimized original photos and three original videos into protected storage.",
);

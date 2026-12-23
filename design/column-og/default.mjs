// node design/column-og/default.mjs (macOS / ヒラギノ角ゴシック)
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const asset = (path) =>
  fileURLToPath(new URL("../../public/" + path, import.meta.url));
const logo = await sharp(asset("lp/zeimee-logo.png"))
  .resize(1120)
  .tint("#000000")
  .modulate({ brightness: 0 })
  .png()
  .toBuffer();
const caption = await sharp({
  text: {
    text: "AI導入支援・AI顧問",
    font: "Hiragino Sans Bold 104",
    rgba: true,
  },
})
  .png()
  .toBuffer({ resolveWithObject: true });
const image = await sharp({
  create: { width: 2400, height: 1260, channels: 3, background: "white" },
})
  .composite([
    { input: logo, top: 370, left: 640 },
    {
      input: caption.data,
      top: 704,
      left: Math.round((2400 - caption.info.width) / 2),
    },
  ])
  .png()
  .toBuffer();
await sharp(image)
  .resize(1200, 630)
  .png({ compressionLevel: 9 })
  .toFile(asset("og/default.png"));

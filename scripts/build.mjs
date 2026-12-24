// 배포용 dist/ 폴더를 만든다.
// 1) 실제 사이트에 필요한 파일만 복사 (디자인 초안, README 등은 공개하지 않음)
// 2) images/ 사진을 화면 크기별 webp로 줄여 dist/_img/<폭>/... 에 저장 (script.js의 imgUrl과 짝)
// 3) 카카오톡 공유용 미리보기 이미지(og-image.jpg) 생성
import { cp, mkdir, readdir, rm } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const OUT = "dist";
const PUBLIC = ["index.html", "styles.css", "script.js", "content.json", "robots.txt", "sitemap.xml", "_redirects", "_headers", "admin", "images"];
// script.js에서 쓰는 폭을 모두 포함해야 한다.
const WIDTHS = [200, 320, 400, 480, 640, 700, 800, 1100, 1200, 1800];
const OG_SOURCE = "images/main2.jpeg";

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
for (const p of PUBLIC) await cp(p, path.join(OUT, p), { recursive: true });

const files = (await readdir("images", { recursive: true })).filter((f) => /\.(jpe?g|png|webp|gif)$/i.test(f));
for (const f of files) {
  const src = path.join("images", f);
  for (const w of WIDTHS) {
    const dest = path.join(OUT, "_img", String(w), "images", f + ".webp");
    await mkdir(path.dirname(dest), { recursive: true });
    try {
      await sharp(src, { animated: /\.gif$/i.test(f) })
        .rotate()
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality: 78 })
        .toFile(dest);
    } catch (e) {
      // 사진 한 장이 깨졌다고 사이트 전체 배포가 멈추지 않도록, 화면에서는 원본으로 대체된다.
      console.warn(`[이미지 건너뜀] ${src}: ${e.message}`);
      await rm(dest, { force: true });
      break;
    }
  }
}
await sharp(OG_SOURCE).rotate().resize(1200, 630, { fit: "cover" }).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(OUT, "og-image.jpg"));
console.log(`dist/ 완료: 사진 ${files.length}장 최적화`);

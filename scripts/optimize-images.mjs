// 사진 자동 정리: assets/uploads 안의 사진을 긴 변 최대 2000px, 품질 82 로 줄이고
// 사진 크기 목록(content/dims.json)을 새로 만든다. (GitHub Actions 가 올릴 때마다 자동 실행)
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const DIR = 'assets/uploads';
const MAX = 2000;
const dims = {};
let changed = 0;

for (const name of fs.readdirSync(DIR).sort()) {
  const file = path.join(DIR, name);
  if (!/\.(jpe?g|png|webp)$/i.test(name)) continue;
  const input = fs.readFileSync(file);
  const img = sharp(input, { failOn: 'none' }).rotate();           // 폰 사진의 회전 정보 반영
  const meta = await sharp(input).rotate().metadata();
  const w = meta.width, h = meta.height;
  const tooBig = Math.max(w, h) > MAX || input.length > 2.5 * 1024 * 1024;
  if (tooBig) {
    const out = await img.resize({ width: MAX, height: MAX, fit: 'inside', withoutEnlargement: true })
      .toFormat(/\.png$/i.test(name) ? 'png' : /\.webp$/i.test(name) ? 'webp' : 'jpeg', { quality: 82, mozjpeg: true }).toBuffer({ resolveWithObject: true });
    if (out.data.length < input.length) { fs.writeFileSync(file, out.data); changed++; dims[`${DIR}/${name}`] = [out.info.width, out.info.height]; continue; }
  }
  dims[`${DIR}/${name}`] = [w, h];
}
fs.writeFileSync('content/dims.json', JSON.stringify(dims) + '\n');
console.log(`사진 ${Object.keys(dims).length}장 확인, ${changed}장 줄임`);

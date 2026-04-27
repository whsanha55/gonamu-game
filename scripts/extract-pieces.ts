#!/usr/bin/env bun
/**
 * 장기 기물 스프라이트 → 14장의 개별 PNG 추출.
 *
 * 입력: public/janggi/pieces/_source/classic-red-blue.png  (1694×107)
 * 출력: public/janggi/pieces/classic/{han|cho}-{type}.png  (14장, 타이트 크롭)
 *       public/janggi/pieces/classic/manifest.json         (각 PNG의 폭/높이)
 *
 * 타이트 크롭: sharp.trim()으로 프레임 외곽 흰 여백을 제거 → 팔각 아트워크 외곽이
 * 이미지 가장자리에 닿게. PieceIcon이 별도 inset 보정 없이 그대로 렌더할 수 있다.
 *
 * 사용: bun run scripts/extract-pieces.ts
 */
import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { type Side, type PieceType } from "../lib/janggi/types";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const SRC = resolve(ROOT, "public/janggi/pieces/_source/classic-red-blue.png");
const OUT_DIR = resolve(ROOT, "public/janggi/pieces/classic");

const FRAMES: Record<Side, Record<PieceType, { x: number; y: number; w: number; h: number }>> = {
  han: {
    king:     { x: 1090, y: 1, w: 119, h: 105 },
    guard:    { x: 1453, y: 1, w: 119, h: 105 },
    elephant: { x: 1574, y: 1, w: 119, h: 105 },
    horse:    { x: 1211, y: 1, w: 119, h: 105 },
    chariot:  { x:  848, y: 1, w: 119, h: 105 },
    cannon:   { x: 1332, y: 1, w: 119, h: 105 },
    soldier:  { x:  969, y: 1, w: 119, h: 105 },
  },
  cho: {
    king:     { x:  122, y: 1, w: 119, h: 105 },
    guard:    { x:  485, y: 1, w: 119, h: 105 },
    elephant: { x:  606, y: 1, w: 119, h: 105 },
    horse:    { x:  243, y: 1, w: 119, h: 105 },
    chariot:  { x:    1, y: 1, w: 119, h: 105 },
    cannon:   { x:  364, y: 1, w: 119, h: 105 },
    soldier:  { x:  727, y: 1, w: 119, h: 105 },
  },
};

type ManifestEntry = { url: string; w: number; h: number };
type Manifest = Record<Side, Record<PieceType, ManifestEntry>>;

async function main() {
  await mkdir(OUT_DIR, { recursive: true });

  const manifestEntries: [Side, Record<PieceType, ManifestEntry>][] = [];

  for (const side of Object.keys(FRAMES) as Side[]) {
    const typeEntries: [PieceType, ManifestEntry][] = [];
    for (const type of Object.keys(FRAMES[side]) as PieceType[]) {
      const frame = FRAMES[side][type];
      const fileName = `${side}-${type}.png`;
      const outPath = resolve(OUT_DIR, fileName);

      // sharp는 extract와 trim을 같은 파이프라인에서 못 쓰므로 buffer로 분리.
      const extracted = await sharp(SRC)
        .extract({ left: frame.x, top: frame.y, width: frame.w, height: frame.h })
        .toBuffer();
      const trimmedBuffer = await sharp(extracted)
        .trim({ threshold: 10 })
        .png({ compressionLevel: 9 })
        .toBuffer();

      const meta = await sharp(trimmedBuffer).metadata();
      if (!meta.width || !meta.height) {
        throw new Error(`failed to read trimmed metadata for ${side}-${type}`);
      }

      await writeFile(outPath, trimmedBuffer);
      typeEntries.push([type, {
        url: `/janggi/pieces/classic/${fileName}`,
        w: meta.width,
        h: meta.height,
      }]);
      console.log(
        `  ${side}-${type}: ${frame.w}×${frame.h} → ${meta.width}×${meta.height}`,
      );
    }
    manifestEntries.push([side, Object.fromEntries(typeEntries) as Record<PieceType, ManifestEntry>]);
  }

  const manifest: Manifest = Object.fromEntries(manifestEntries) as Manifest;
  const manifestPath = resolve(OUT_DIR, "manifest.json");
  await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
  console.log(`\nwrote: ${manifestPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

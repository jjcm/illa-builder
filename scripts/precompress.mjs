#!/usr/bin/env node
/**
 * Pre-generate max-level gzip siblings for compressible static build output,
 * so the web server (nginx `gzip_static on`) can serve dense, pre-compressed
 * bytes without spending CPU per request.
 *
 * Usage: node scripts/precompress.mjs <dist-dir> [...more dirs]
 */
import { promises as fs } from "node:fs"
import { extname, join } from "node:path"
import { promisify } from "node:util"
import { gzip } from "node:zlib"

const gzipAsync = promisify(gzip)

const COMPRESSIBLE = new Set([
  ".js",
  ".mjs",
  ".css",
  ".html",
  ".svg",
  ".json",
  ".txt",
  ".xml",
  ".webmanifest",
])
// Not worth a sibling below this size: the transfer is already one packet.
const MIN_BYTES = 1024

async function* walk(dir) {
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) yield* walk(path)
    else yield path
  }
}

let files = 0
let before = 0
let after = 0
for (const dir of process.argv.slice(2)) {
  for await (const path of walk(dir)) {
    if (!COMPRESSIBLE.has(extname(path))) continue
    if (path.endsWith(".map")) continue
    const source = await fs.readFile(path)
    if (source.length < MIN_BYTES) continue
    const compressed = await gzipAsync(source, { level: 9 })
    if (compressed.length >= source.length) continue
    await fs.writeFile(`${path}.gz`, compressed)
    files += 1
    before += source.length
    after += compressed.length
  }
}
console.log(
  `precompress: ${files} files, ${(before / 1048576).toFixed(1)}MB -> ${(
    after / 1048576
  ).toFixed(1)}MB gzip`,
)

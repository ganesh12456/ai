// Chunked parallel video renderer: splits the timeline into ~90s chunks,
// renders each chunk with a fresh headless Chrome instance (avoiding long-session CDP stalls),
// then concatenates chunks losslessly and muxes data/mix.wav into the final 1080p MP4.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outFile = path.resolve(ROOT, process.argv[2] || '../Ep03_Git_UnderTheHood_v1.mp4');
const CHUNK_SEC = 75; // ~2250 frames per fresh Chrome session (fast & never stalls)
const CONCURRENCY = 3;

// Read duration from data/timeline.js
const tlSrc = fs.readFileSync(path.join(ROOT, 'data/timeline.js'), 'utf8');
const tl = JSON.parse(tlSrc.replace(/^window\.TL\s*=\s*/, '').replace(/;\s*$/, ''));
const dur = tl.duration;

const chunkDir = path.join(ROOT, 'work/chunks');
fs.mkdirSync(chunkDir, { recursive: true });

const chunks = [];
for (let a0 = 0, idx = 0; a0 < dur; a0 += CHUNK_SEC, idx++) {
  const a1 = Math.min(dur, a0 + CHUNK_SEC);
  const file = path.join(chunkDir, `chunk_${String(idx).padStart(2, '0')}.mp4`);
  chunks.push({ idx, a0, a1, file });
}

console.log(`Rendering ${dur.toFixed(2)}s in ${chunks.length} chunks (${CHUNK_SEC}s each, concurrency=${CONCURRENCY})...`);

function runChunk(ch) {
  return new Promise((res, rej) => {
    const t0 = Date.now();
    const p = spawn(process.execPath, [
      path.join(ROOT, 'tools/capture.mjs'),
      'video',
      ch.file,
      String(ch.a0),
      String(ch.a1),
    ], { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] });
    let err = '';
    p.stderr.on('data', (d) => { err += d.toString(); });
    p.on('close', (code) => {
      if (code !== 0) return rej(new Error(`chunk ${ch.idx} failed (${code}): ${err}`));
      console.log(`  [chunk ${ch.idx + 1}/${chunks.length}] ${ch.a0.toFixed(1)}s..${ch.a1.toFixed(1)}s done in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
      res();
    });
  });
}

let next = 0;
async function worker() {
  while (next < chunks.length) {
    const ch = chunks[next++];
    if (fs.existsSync(ch.file) && fs.statSync(ch.file).size > 50000) {
      console.log(`  [chunk ${ch.idx + 1}/${chunks.length}] cached`);
      continue;
    }
    await runChunk(ch);
  }
}

await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

// Concatenate video streams losslessly and mux full mastered data/mix.wav cleanly (zero audio seam clicks!)
const listFile = path.join(chunkDir, 'concat.txt');
fs.writeFileSync(listFile, chunks.map((c) => `file '${c.file.replace(/\\/g, '/')}'`).join('\n'));

console.log('Concatenating chunks & muxing mastered data/mix.wav...');
const ff = spawnSync('ffmpeg', [
  '-v', 'error', '-y',
  '-f', 'concat', '-safe', '0', '-i', listFile,
  '-i', path.join(ROOT, 'data/mix.wav'),
  '-map', '0:v:0', '-map', '1:a:0',
  '-c:v', 'copy',
  '-c:a', 'aac', '-b:a', '192k',
  '-shortest', '-movflags', '+faststart',
  outFile,
], { stdio: 'inherit' });

if (ff.status !== 0) throw new Error('Final ffmpeg concat/mux failed');
const sz = (fs.statSync(outFile).size / 1e6).toFixed(1);
console.log(`DONE: ${outFile} (${sz} MB)`);

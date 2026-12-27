// Builds the hand-drawn, static artwork. Run: node scripts/build-art.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { heroWide, heroSlim } from './hero.mjs';
import tiles from './tiles.mjs';
const out = new URL('../assets/', import.meta.url);
mkdirSync(out, { recursive: true });
const files = { 'hero.svg': heroWide(), 'hero-slim.svg': heroSlim() };
Object.assign(files, tiles);
for (const [f, s] of Object.entries(files)) { writeFileSync(new URL(f, out), s); console.log(f, (s.length / 1024).toFixed(1) + ' KB'); }

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('..', import.meta.url);
const preset = JSON.parse(readFileSync(new URL('default.json', root), 'utf8'));

const expected = [
  ['erlang', '29.2.1', 5],
  ['erlang', '29.2.1', 6],
  ['erlang', '29.2.1', 7],
  ['rebar', '3.28.0', 8],
  ['erlang', '29.0', 11],
  ['erlang', '29.2', 12],
  ['erlang', '29.2', 13],
];

function extract(text) {
  const found = [];
  for (const m of preset.customManagers) {
    for (const s of m.matchStrings) {
      for (const hit of text.matchAll(new RegExp(s, 'gm'))) {
        const line = text.slice(0, hit.index + hit[0].indexOf(hit.groups.currentValue)).split('\n').length;
        found.push([m.depNameTemplate, hit.groups.currentValue, line]);
      }
    }
  }
  return found.sort((a, b) => a[2] - b[2]);
}

const files = process.argv.slice(2);
if (files.length > 0) {
  for (const f of files) {
    for (const [dep, value, line] of extract(readFileSync(f, 'utf8'))) {
      console.log(`${f}:${line}: ${dep} ${value}`);
    }
  }
} else {
  const fixture = fileURLToPath(new URL('test/fixtures/workflow.yml', root));
  const got = JSON.stringify(extract(readFileSync(fixture, 'utf8')));
  const want = JSON.stringify(expected);
  if (got !== want) {
    console.error(`regex mismatch\n got: ${got}\nwant: ${want}`);
    process.exit(1);
  }
  console.log(`ok: ${expected.length} matches in ${fixture}`);
}

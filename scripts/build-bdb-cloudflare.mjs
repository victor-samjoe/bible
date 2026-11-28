// Gera verbetes públicos por faixa Strong, preservando estruturas e créditos.
import { createReadStream } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { createInterface } from 'node:readline';

const entries = new Map(), links = [];
const stream = createInterface({ input: createReadStream('data/generated/lexicons/lexicon-index.ndjson', { encoding:'utf8' }), crlfDelay: Infinity });
for await (const line of stream) {
  const x = JSON.parse(line);
  if (x.type === 'bdb') entries.set(x.bdbId, x);
  if (x.type === 'bdb_link' && typeof x.lexemeKey === 'string') links.push(x);
}
const grouped = new Map(); let pairs=0, missing=0;
for (const x of links) {
  const match = /^hbo:H(\d+)[a-z]?$/i.exec(x.lexemeKey);
  if (!match) continue;
  const entry=entries.get(x.bdbId); if (!entry) { missing++; continue; }
  const shard=String(Math.floor(Number(match[1])/100)).padStart(3,'0');
  const part=grouped.get(shard) ?? {}; const list=part[x.lexemeKey] ?? [];
  if (!list.some(item=>item.bdbId===entry.bdbId)) { list.push(entry); pairs++; }
  part[x.lexemeKey]=list; grouped.set(shard,part);
}
if (missing) throw Error(`Ligações sem verbete: ${missing}`);
await mkdir('public/lexico-bdb/v1',{recursive:true});
let bytes=0;
for(const [shard,records] of grouped) {
  const payload=JSON.stringify({schema:'bereanos.bdb/1', shard, records});
  await writeFile(`public/lexico-bdb/v1/${shard}.json`,payload); bytes+=Buffer.byteLength(payload);
}
console.log(JSON.stringify({sourceEntries:entries.size, links:links.length, pairs, shards:grouped.size, bytes}));

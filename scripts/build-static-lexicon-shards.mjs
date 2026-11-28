// Exporta apenas capítulos compatíveis com todos os campos publicados.
import nextEnv from '@next/env';
import pg from 'pg';
import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
import { createHash } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
nextEnv.loadEnvConfig(process.cwd());
if (!process.env.DATABASE_URL) throw Error('DATABASE_URL ausente');
const client = new pg.Client({ connectionString:process.env.DATABASE_URL, connectionTimeoutMillis:15000, statement_timeout:30000 });
let rows;
try { await client.connect(); await client.query('BEGIN READ ONLY'); ({rows}=await client.query("SELECT language, book_code, chapter, source_sha256, payload FROM lexicon_chapter_shards WHERE language='hbo' AND book_code='GEN'")); await client.query('ROLLBACK'); }
catch (error) { console.error('Comparação indisponível; código:', typeof error?.code === 'string' ? error.code : 'indeterminado'); process.exitCode=1; }
finally { await client.end(); }
if (!rows) process.exit(1);
const published=new Map(rows.map(x=>[`${x.language}:${x.book_code}:${x.chapter}`,x]));
const override=JSON.parse(await readFile('data/generated/lexicons/shard-hbo-GEN-1.ndjson','utf8'));
const groups = new Map();
const stream=createInterface({input:createReadStream('data/generated/lexicons/chapter-shards.ndjson',{encoding:'utf8'}),crlfDelay:Infinity});
for await (const line of stream) { const x=JSON.parse(line); if(x.l==='hbo' && x.b==='GEN') groups.set(`${x.l}:${x.b}:${x.c}`,x); }
groups.set(`${override.l}:${override.b}:${override.c}`,override);
function compatible(local,remote) {
  if (!local?.v || !remote?.v || !isDeepStrictEqual(Object.keys(local.v).sort(),Object.keys(remote.v).sort())) return false;
  return Object.keys(local.v).every(ref => {
    const a=local.v[ref], b=remote.v[ref];
    return Array.isArray(a) && Array.isArray(b) && a.length===b.length && a.every((row,i) => Array.isArray(row) && Array.isArray(b[i]) && (b[i].length===10 || b[i].length===11) && row.length===11 && isDeepStrictEqual(row.slice(0,b[i].length),b[i]));
  });
}
let matched=0, notPublished=0, mismatched=0, bytes=0;
for (const [key,x] of groups) {
  if (!published.has(key)) { notPublished++; continue; }
  if (!compatible(x.p,published.get(key).payload) || createHash('sha256').update(JSON.stringify(x.p)).digest('hex')!==x.h) { if (mismatched<3) console.log(JSON.stringify({key,reason:'conteúdo ou integridade divergente'})); mismatched++; continue; }
  if (!/^(hbo|grc)$/.test(x.l) || !/^[A-Z0-9]{3}$/.test(x.b) || !Number.isInteger(x.c) || x.c<1 || x.c>150) throw Error('Chave inválida');
  const dir=`public/lexico-capitulos/v1/${x.l}`; await mkdir(dir,{recursive:true});
  const value=JSON.stringify(x); await writeFile(`${dir}/${x.b}-${x.c}.json`,value); bytes+=Buffer.byteLength(value); matched++;
}
console.log(JSON.stringify({published:published.size,local:groups.size,matched,notPublished,mismatched,bytes}));
if (!matched || mismatched || notPublished || matched!==published.size) process.exitCode=2;

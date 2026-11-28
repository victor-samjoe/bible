// Read-only comparison. Loads connection settings without printing credentials.
import nextEnv from '@next/env';
import pg from 'pg';
import { readFile } from 'node:fs/promises';
nextEnv.loadEnvConfig(process.cwd());
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL indisponível');
const local = JSON.parse(await readFile('data/generated/blivre.json', 'utf8'));
const clean = s => s.replace(/\\(?:f|x)\b[\s\S]*?\\(?:f|x)\*/g, ' ').replace(/\\add\*?/g, '').replace(/\\[a-z0-9]+\*?(?:\s+)?/gi, '').replace(/\s+/g, ' ').trim();
const client = new pg.Client({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 10000, statement_timeout: 20000 });
try {
  await client.connect();
  await client.query('BEGIN READ ONLY');
  const { rows } = await client.query(`SELECT b.id AS book_id, b.slug, c.id AS chapter_id, c.number AS chapter, v.id AS verse_id, v.number AS verse, v.content, v.published, t.status FROM translations t JOIN books b ON b.translation_id=t.id JOIN chapters c ON c.book_id=b.id JOIN verses v ON v.chapter_id=c.id WHERE t.id=$1 ORDER BY b.order_no,c.number,v.number`, [local.books[0].translation_id]);
  const chapters = new Map(local.chapters.map(x => [x.id, x]));
  const books = new Map(local.books.map(x => [x.id, x]));
  const map = new Map(local.verses.map(v => { const c=chapters.get(v.chapter_id), b=books.get(c?.book_id); return [`${b?.slug}:${c?.number}:${v.number}`, {v,c,b}]; }));
  const counts = { remote: rows.length, local: map.size, unpublished: 0, notApproved: 0, missing: 0, textMismatch: 0, idMismatch: 0 };
  for (const row of rows) {
    if (!row.published) counts.unpublished++;
    if (row.status !== 'approved') counts.notApproved++;
    const item = map.get(`${row.slug}:${row.chapter}:${row.verse}`);
    if (!item) { counts.missing++; continue; }
    if (clean(row.content) !== clean(item.v.content)) counts.textMismatch++;
    if (row.book_id !== item.b.id || row.chapter_id !== item.c.id || row.verse_id !== item.v.id) counts.idMismatch++;
  }
  console.log(JSON.stringify(counts));
  await client.query('ROLLBACK');
  if (counts.remote !== counts.local || counts.unpublished || counts.notApproved || counts.missing || counts.textMismatch || counts.idMismatch) process.exitCode=2;
} catch { console.error('Comparação indisponível: falha de acesso ou consulta; nenhuma credencial foi exibida.'); process.exitCode=1; }
finally { await client.end(); }

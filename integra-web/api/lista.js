// La lista de mails en CSV, para la planilla de Noe. Solo responde con la clave LISTA_CLAVE.
import { list } from '@vercel/blob';
import { createHash, timingSafeEqual } from 'node:crypto';
const h = s => createHash('sha256').update(String(s)).digest();
const cel = s => '"' + String(s).replace(/^[=+\-@\t\r]+/, '').replace(/"/g, '""') + '"';
export async function GET(req) {
  const k = new URL(req.url).searchParams.get('k') ?? '', clave = process.env.LISTA_CLAVE;
  if (!clave || !timingSafeEqual(h(k), h(clave))) return new Response('No', { status: 404 });
  const filas = []; let cursor;
  do {
    const r = await list({ prefix: 'mails/', limit: 1000, cursor });
    for (const b of r.blobs) {
      const m = b.pathname.match(/^mails\/([^_]+)_(.+)\.txt$/); if (!m) continue;
      try { filas.push([m[1], ...JSON.parse(Buffer.from(m[2], 'base64url').toString())]) } catch {}
    }
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  const reales = filas.filter(f => !f[2].endsWith('@example.com')); // sin las pruebas
  reales.sort((a, b) => b[0].localeCompare(a[0]));
  const fecha = iso => new Intl.DateTimeFormat('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', dateStyle: 'short', timeStyle: 'short', hour12: false }).format(new Date(iso)).replace(',', '');
  const csv = [['Fecha', 'Nombre', 'Mail', 'Acepta mails', 'Guía'], ...reales.map(f => [fecha(f[0]), f[1], f[2], f[3] ? 'Sí' : 'No', f[4]])].map(f => f.map(cel).join(',')).join('\n');
  return new Response(csv, { headers: { 'content-type': 'text/csv; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
}

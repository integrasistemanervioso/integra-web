// Guarda nombre, mail y permiso de quien abre una guía gratis. Almacén privado "mails-guias".
import { put } from '@vercel/blob';
const GUIAS = ['Guía Calma', 'Fiestas en calma'];
export async function POST(req) {
  let d;
  try { d = await req.json() } catch { return new Response(null, { status: 400 }) }
  const nombre = String(d?.nombre ?? '').replace(/\s+/g, ' ').trim().slice(0, 80);
  const mail = String(d?.mail ?? '').trim().toLowerCase().slice(0, 160);
  if (d?.web) return new Response(null, { status: 204 }); // trampa para robots
  if (!nombre || !/^[^\s@,;"<>]+@[^\s@,;"<>]+\.[^\s@,;"<>]{2,}$/.test(mail) || !GUIAS.includes(d?.guia)) return new Response(null, { status: 400 });
  // el dato viaja en el nombre del archivo: así la lista se lee de una sola vez
  const dato = Buffer.from(JSON.stringify([nombre, mail, d.acepta === true, d.guia])).toString('base64url');
  await put(`mails/${new Date().toISOString()}_${dato}.txt`, '1', { access: 'private', addRandomSuffix: false });
  return new Response(null, { status: 204 });
}

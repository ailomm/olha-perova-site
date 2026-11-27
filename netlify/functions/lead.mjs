// Отримує заявку з форми сайту і пересилає її в Telegram.
// Токен бота і ID чату беруться з налаштувань Netlify (Environment variables):
//   TG_TOKEN   — токен від @BotFather
//   TG_CHAT_ID — ваш ID від @userinfobot
const clip = (v, n) => String(v ?? '').trim().slice(0, n);

export default async (req) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });
  const token = process.env.TG_TOKEN, chat = process.env.TG_CHAT_ID;
  if (!token || !chat) return Response.json({ ok: false, error: 'not configured' }, { status: 500 });

  let f;
  try { f = new URLSearchParams(await req.text()); } catch { return new Response('Bad request', { status: 400 }); }
  if (f.get('bot-field')) return Response.json({ ok: true }); // спам-бот заповнив приховане поле

  const name = clip(f.get('name'), 100), contact = clip(f.get('contact'), 100);
  if (!name || !contact) return Response.json({ ok: false, error: 'missing fields' }, { status: 400 });

  const text = [
    '📩 Нова заявка з сайту',
    `👤 Ім'я: ${name}`,
    `💬 Контакт: ${contact}`,
    `🎬 Послуга: ${clip(f.get('service'), 100) || '—'}`,
    `📝 Про проєкт: ${clip(f.get('msg'), 2000) || '—'}`,
    f.get('lang') === 'en' ? '🌍 Мова сайту: EN' : '',
  ].filter(Boolean).join('\n');

  const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chat, text, disable_web_page_preview: true }),
  });
  if (!r.ok) return Response.json({ ok: false, error: 'telegram' }, { status: 502 });
  return Response.json({ ok: true });
};

export const config = { path: '/api/lead' };

/* global process */
import { chatbotLimiter } from '../../../lib/rateLimit';
import { sanitizeText, normalizeIndianPhone } from '../../../lib/formValidation';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const rateCheck = await chatbotLimiter.check(req, 'wa-bot');
  if (!rateCheck.success) {
    res.setHeader('Retry-After', '60');
    return res.status(429).json({ error: 'Too many requests' });
  }

  const { sessionId, message, name, mobile } = req.body ?? {};
  const cleanMessage = sanitizeText(message, 500);
  const cleanMobile = normalizeIndianPhone(mobile) || sanitizeText(mobile, 20);

  if (!cleanMessage || !cleanMobile) {
    return res.status(400).json({ error: 'Missing required fields: message, mobile' });
  }

  const AI_ENDPOINT =
    process.env.WHATSAPP_AI_ENDPOINT || 'https://api.bharatproperties.co/api/whatsapp-ai';

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);

  try {
    const aiRes = await fetch(AI_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sessionId: sanitizeText(sessionId || '', 80),
        message: cleanMessage,
        name: sanitizeText(name || '', 80),
        mobile: cleanMobile,
        source: 'WhatsApp',
      }),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!aiRes.ok) {
      return res.status(aiRes.status).json({ error: 'Unable to reach WhatsApp AI assistant' });
    }

    const aiData = await aiRes.json();
    return res.status(200).json({
      reply: typeof aiData?.reply === 'string' ? aiData.reply : undefined,
      success: Boolean(aiData?.success ?? true),
    });
  } catch (err) {
    clearTimeout(timeoutId);
    if (err?.name === 'AbortError') {
      return res.status(504).json({ error: 'Gateway timeout' });
    }
    console.error('WhatsApp AI webhook error:', err?.message || 'unknown');
    return res.status(502).json({ error: 'Unable to reach WhatsApp AI assistant' });
  }
}

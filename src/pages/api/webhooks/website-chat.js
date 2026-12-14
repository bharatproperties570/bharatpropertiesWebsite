/* global process */
import { chatbotLimiter } from '../../../lib/rateLimit';
import { sanitizeText } from '../../../lib/formValidation';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const rateCheck = await chatbotLimiter.check(req, 'chat');
  if (!rateCheck.success) {
    res.setHeader('Retry-After', '60');
    return res.status(429).json({
      success: false,
      reply: 'You are sending messages too quickly. Please wait a minute before sending another message.',
    });
  }

  const { message, name } = req.body ?? {};

  if (!message || typeof message !== 'string' || message.trim().length === 0) {
    return res.status(400).json({ error: 'Missing required field: message' });
  }

  if (message.length > 500) {
    return res.status(400).json({ error: 'Message exceeds maximum length of 500 characters' });
  }

  const sanitizedMessage = sanitizeText(message, 500);
  const sanitizedName = sanitizeText(name || '', 80);

  const fallbackContactReply =
    'Thank you for reaching out to Bharat Properties. Please call us at +91-9991333570 (Kurukshetra) or +91-9991000570 (Mohali), or write to info@bharatproperties.co.';

  try {
    const msgLower = sanitizedMessage.toLowerCase();
    let reply = 'Hello! I am the Bharat Properties assistant. How can I help you with properties in Kurukshetra, Mohali, Chandigarh, or Panchkula?';

    if (sanitizedMessage.includes('User provided contact info')) {
      reply = `Thank you, ${sanitizedName || 'there'}. I have noted your contact details. Are you looking to buy, sell, or rent a property today?`;
    } else if (msgLower.includes('buy') || msgLower.includes('kharidna') || msgLower.includes('lena')) {
      reply = 'We would be glad to help you buy. Are you looking for a residential plot, apartment, builder floor, or commercial property, and in which city?';
    } else if (msgLower.includes('sell') || msgLower.includes('bechna')) {
      reply = 'We can assist with listing and valuation guidance. Could you share the city, sector, and property type?';
    } else if (msgLower.includes('plot')) {
      reply = 'We assist with residential and commercial plots across Kurukshetra, Mohali, Panchkula, and Tricity corridors. What sector or budget range are you considering?';
    } else if (msgLower.includes('mohali')) {
      reply = 'Our Mohali office is on PR 7, Airport Road, Sector 82 Industrial Area (+91-9991000570). What kind of property are you exploring in Mohali?';
    } else if (msgLower.includes('kurukshetra') || msgLower.includes('sec 3') || msgLower.includes('sector 3') || msgLower.includes('sec 4')) {
      reply = 'Our Kurukshetra HQ is at Shop No 166, Sector 3 Market (+91-9991333570). Would you like to explore plots or schedule a site visit?';
    } else if (msgLower.includes('price') || msgLower.includes('budget') || msgLower.includes('cr')) {
      reply = 'Thank you. Share your preferred city and property category, or book a consultation so an advisor can share matching options.';
    } else if (msgLower.includes('hi') || msgLower.includes('hello') || msgLower.includes('gm')) {
      reply = 'Hello! Welcome to Bharat Properties. Are you looking to buy, sell, or enquire about a property?';
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && !sanitizedMessage.includes('User provided contact info')) {
      const geminiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent';
      const systemText =
        'You are a helpful real estate assistant for Bharat Properties serving Kurukshetra, Mohali, Chandigarh, Panchkula, Zirakpur, Kharar, and New Chandigarh. Answer concisely and responsibly without inventing RERA numbers, property counts, prices, or guaranteed returns.';

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);

      try {
        const response = await fetch(geminiUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemText }] },
            contents: [{ role: 'user', parts: [{ text: sanitizedMessage }] }],
          }),
          signal: controller.signal,
        });
        clearTimeout(timeoutId);

        if (response.ok) {
          const data = await response.json();
          const generated = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (generated) {
            reply = generated;
          }
        }
      } catch (fetchErr) {
        clearTimeout(timeoutId);
        console.warn('[Website Chatbot] Gemini request skipped/timed out:', fetchErr?.message || 'unknown');
      }
    }

    return res.status(200).json({ success: true, reply });
  } catch (err) {
    console.error('[Website Chatbot Error]:', err?.message || 'unknown');
    return res.status(200).json({ success: true, reply: fallbackContactReply });
  }
}

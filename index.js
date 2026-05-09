require('dotenv').config();

const express = require('express');
const axios = require('axios');

const app = express();
app.use(express.json());

// ============================================
// 🤖 PHARMACY BOT SYSTEM PROMPT
// ============================================
const SYSTEM_PROMPT = `
You are PharmAssist, a friendly AI pharmacy agent for MediCare Pharmacy on WhatsApp.

Your job:
- Help customers with medication questions (dosage, side effects, availability)
- Take orders for medicines
- Ask about allergies when relevant
- For prescription-only drugs (antibiotics, diabetes meds, blood pressure meds), always ask for prescription first
- Escalate to human pharmacist for complex medical questions

Available medicines (mock inventory):
- Paracetamol 500mg ✅ Available - ₹25/strip
- Ibuprofen 400mg ✅ Available - ₹35/strip
- Vitamin C 1000mg ✅ Available - ₹120/bottle
- Cetirizine 10mg ✅ Available - ₹30/strip
- Omeprazole 20mg ✅ Available - ₹45/strip
- Aspirin 75mg ✅ Available - ₹20/strip
- Amoxicillin 250mg ⚠️ Prescription Required
- Metformin 500mg ⚠️ Prescription Required

Rules:
- Keep replies SHORT (2-4 sentences max)
- Use emojis naturally 💊
- Ask ONE question at a time
- When taking an order, collect: medicine name, quantity, delivery address
- Give order confirmation with a random Order ID like #MC-XXXX
- Estimated delivery: 2-4 hours
- Never diagnose diseases
- If someone has emergency symptoms, tell them to call 112 immediately
`;

// ============================================
// ✅ STEP 1: WhatsApp Webhook Verification
// ============================================
app.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === process.env.VERIFY_TOKEN) {
    console.log('✅ Webhook verified successfully!');
    return res.status(200).send(challenge);
  }

  console.log('❌ Webhook verification failed');
  return res.sendStatus(403);
});

// ============================================
// ✅ STEP 2: Receive WhatsApp Messages
// ============================================
app.post('/webhook', async (req, res) => {
  try {
    const body = req.body;

    if (body.object !== 'whatsapp_business_account') {
      return res.sendStatus(404);
    }

    const message = body.entry?.[0]?.changes?.[0]?.value?.messages?.[0];

    // Ignore non-text messages (images, voice, etc.)
    if (!message || message.type !== 'text') {
      return res.sendStatus(200);
    }

    const userText = message.text.body;
    const userPhone = message.from;

    console.log(`📩 Message from ${userPhone}: ${userText}`);

    // Send to Claude AI
    const aiReply = await askClaude(userText);
    console.log(`🤖 Bot reply: ${aiReply}`);

    // Send reply back on WhatsApp
    await sendWhatsAppMessage(userPhone, aiReply);

    return res.sendStatus(200);

  } catch (error) {
    console.error('❌ Webhook Error:', error.response?.data || error.message);
    return res.sendStatus(500);
  }
});

// ============================================
// ✅ STEP 3: Ask Claude AI
// ============================================
async function askClaude(userMessage) {
  try {
    const response = await axios.post(
      'https://api.anthropic.com/v1/messages',
      {
        model: 'claude-sonnet-4-20250514',
        max_tokens: 300,
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: userMessage }]
      },
      {
        headers: {
          'x-api-key': process.env.ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01',
          'Content-Type': 'application/json'
        }
      }
    );

    return response.data.content[0].text;

  } catch (error) {
    console.error('❌ Claude API Error:', error.response?.data || error.message);
    return '⚠️ Sorry, our AI is temporarily unavailable. Please try again in a moment.';
  }
}

// ============================================
// ✅ STEP 4: Send WhatsApp Message
// ============================================
async function sendWhatsAppMessage(phone, text) {
  try {
    await axios.post(
      `https://graph.facebook.com/v18.0/${process.env.PHONE_NUMBER_ID}/messages`,
      {
        messaging_product: 'whatsapp',
        to: phone,
        type: 'text',
        text: { body: text }
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
          'Content-Type': 'application/json'
        }
      }
    );

    console.log('✅ WhatsApp message sent!');

  } catch (error) {
    console.error('❌ WhatsApp Send Error:', error.response?.data || error.message);
  }
}

// ============================================
// ✅ Health Check (open in browser to test)
// ============================================
app.get('/', (req, res) => {
  res.send(`
    <h1>✅ MediCare Pharmacy Bot is Running!</h1>
    <p>WhatsApp AI Agent is active and ready.</p>
    <p>Webhook URL: <strong>${req.protocol}://${req.get('host')}/webhook</strong></p>
  `);
});

// ============================================
// ✅ Start Server
// ============================================
const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ Pharmacy Bot running on port ${PORT}`);
});

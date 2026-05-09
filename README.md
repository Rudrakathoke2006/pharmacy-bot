# 💊 MediCare Pharmacy WhatsApp Bot

An AI-powered WhatsApp pharmacy agent built with Claude AI + Node.js.

---

## 🚀 How to Deploy on Render (Step by Step)

### Step 1 — Upload to GitHub
1. Go to github.com → Sign up / Login
2. Click "New Repository" → Name it `pharmacy-bot`
3. Upload all these files into it
4. Click "Commit changes"

### Step 2 — Deploy on Render
1. Go to render.com → Sign up with GitHub
2. Click "New" → "Web Service"
3. Connect your `pharmacy-bot` GitHub repo
4. Render auto-detects everything ✅
5. Click "Create Web Service"

### Step 3 — Add your Secret Keys on Render
Go to your Render service → "Environment" tab → Add these:

| Key | Value |
|-----|-------|
| ANTHROPIC_API_KEY | your Claude API key |
| WHATSAPP_TOKEN | your Meta token |
| PHONE_NUMBER_ID | your phone number ID |
| VERIFY_TOKEN | mysecrettoken123 |

### Step 4 — Get your live URL
Render gives you a URL like:
```
https://pharmacy-bot.onrender.com
```

### Step 5 — Connect to WhatsApp
1. Go to Meta Developer Dashboard
2. WhatsApp → Configuration → Webhook
3. Callback URL: `https://pharmacy-bot.onrender.com/webhook`
4. Verify Token: `mysecrettoken123`
5. Click Verify → Subscribe to "messages"

---

## ✅ Test it works
Open in browser: `https://pharmacy-bot.onrender.com`
You should see: **MediCare Pharmacy Bot is Running!**

---

## 📁 Files in this project
- `index.js` — Main bot code
- `package.json` — Project config
- `render.yaml` — Render deployment config
- `.env.example` — Template for your secret keys
- `.gitignore` — Keeps your secrets safe

---

## ⚠️ Important
Never upload your `.env` file to GitHub — it contains secret keys!

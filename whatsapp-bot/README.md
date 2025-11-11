# Reel2Notes WhatsApp Bot 🤖

A WhatsApp bot extension that integrates with your existing Reel2Notes API to provide Instagram Reel summarization via WhatsApp.

## 🚀 Features

- ✅ Send Instagram Reel links via WhatsApp
- 🎯 Get AI-powered summaries instantly
- 📝 Detailed study notes with actionable steps
- 💡 Key takeaways and pro tips
- ⚠️ Common mistakes to avoid
- 🔄 Seamless integration with existing API

## 📋 Prerequisites

Make sure your main Reel2Notes Next.js app is running:

```bash
cd ..
npm run dev
```

Your API should be accessible at `http://localhost:3000`

## 🔧 Installation

### Step 1: Install Dependencies

```bash
cd whatsapp-bot
npm install
```

### Step 2: Configure Environment

```bash
cp .env.example .env
```

Edit `.env` and add your API keys (same as main project):

```env
RAPID_API_KEY=your_rapidapi_key
ASSEMBLYAI_API_KEY=your_assemblyai_key
GEMINI_API_KEY=your_gemini_key
GROQ_API_KEY=your_groq_key

API_BASE_URL=http://localhost:3000
BOT_NAME=Reel2Notes Bot
BOT_SESSION=reel-bot-session
```

### Step 3: Start the Bot

```bash
npm start
```

### Step 4: Scan QR Code

- A QR code will appear in your terminal
- Open WhatsApp on your phone
- Go to Settings → Linked Devices → Link a Device
- Scan the QR code

✅ **Bot is now active!**

## 💬 How to Use

### 1. **Send a Reel Link**

```
https://www.instagram.com/reel/ABC123/
```

### 2. **Wait for Processing** (1-2 minutes)

The bot will:

1. Download the video
2. Extract audio
3. Transcribe content
4. Generate AI summary

### 3. **Receive Your Summary**

You'll get a detailed breakdown including:

- 📚 Main concept
- 🔑 Key takeaway
- 🛠️ Tools & resources
- ✅ Actionable steps
- 💡 Why each step matters
- ⚠️ Common mistakes
- 🔥 Pro tips

## 🎯 Supported Commands

- **Send a reel link** - Get summary
- `help` - Show help message
- `status` - Check bot status

## 🔧 Supported Link Formats

- `https://instagram.com/reel/ABC123/`
- `https://instagram.com/p/XYZ789/`
- `https://instagram.com/tv/DEF456/`
- `https://instagr.am/reel/GHI789/`

## 📊 Example Interaction

```
You: https://instagram.com/reel/DQLZnybgoBN/

Bot: 🎬 Processing your Instagram Reel...
     ⏳ This may take 1-2 minutes:
     1️⃣ Downloading video
     2️⃣ Extracting audio
     3️⃣ Transcribing content
     4️⃣ Generating AI summary

     Please wait...

Bot: 📚 How to Master Clash Royale Strategies

     💡 Concept:
     Learn advanced gameplay techniques...

     🔑 Key Takeaway:
     Focus on elixir management first...

     ✅ Actionable Steps:
     1. Build a balanced deck...
     2. Practice elixir counting...
     ...
```

## 🐛 Troubleshooting

### QR Code Not Showing

```bash
# Run with debug mode
npm start
```

### Bot Not Responding

1. Check if Next.js API is running: `http://localhost:3000`
2. Verify `.env` file has correct `API_BASE_URL`
3. Check API keys are configured in main project's `.env.local`

### API Connection Error

```bash
# Test API manually
curl http://localhost:3000/api/health
```

### "Processing..." Forever

- API might be down
- Check terminal for error logs
- Verify API keys are valid

## 🚀 Deployment (Optional)

### Deploy to Render.com (Free)

1. Push code to GitHub
2. Create new Web Service on Render
3. Connect your repository
4. Set environment variables
5. Deploy!

**Important:** For production, change `API_BASE_URL` to your deployed Next.js URL

### Deploy to Railway.app

```bash
railway login
railway init
railway up
```

## ⚙️ Advanced Configuration

### Change Bot Session Name

Edit `.env`:

```env
BOT_SESSION=my-custom-session
```

### Enable Headful Mode (See Browser)

Edit `index.js`:

```javascript
headless: false,  // Line 26
```

### Change Timeout

Edit `index.js`:

```javascript
timeout: 300000, // 5 minutes (Line 129)
```

## 📁 Project Structure

```
whatsapp-bot/
├── index.js          # Main bot logic
├── package.json      # Dependencies
├── .env.example      # Example environment config
├── .env              # Your actual config (gitignored)
├── README.md         # This file
└── tokens/           # WhatsApp session data (auto-generated)
```

## 🔐 Security Notes

- ⚠️ Never commit `.env` file
- ⚠️ Keep API keys secret
- ⚠️ Don't share QR code screenshots
- ✅ Use environment variables for all secrets
- ✅ Validate user input before processing

## 💸 Cost Breakdown

| Service    | Cost                        |
| ---------- | --------------------------- |
| Venom-Bot  | Free                        |
| RapidAPI   | Free tier (50 requests/day) |
| AssemblyAI | Free tier (5 hours/month)   |
| Gemini     | Free tier (60 req/min)      |
| Groq       | Free tier (generous)        |
| Hosting    | Free (Render/Railway)       |

**Total:** $0/month for light usage! 🎉

## 🤝 Integration with Main Project

This bot is a **separate service** that communicates with your existing Next.js API:

```
WhatsApp User → Venom-Bot (this folder) → Next.js API (parent folder) → AI Services
```

**No changes needed** to your existing web app!

## 📝 Development

### Run in Watch Mode

```bash
npm run dev
```

### View Logs

```bash
# Logs are printed to console
# For production, pipe to file:
npm start > bot.log 2>&1
```

### Clear Session

```bash
rm -rf tokens/
npm start
# Scan QR code again
```

## 🎯 Future Enhancements

- [ ] Multi-user conversation history
- [ ] Support for voice messages
- [ ] Image caption summarization
- [ ] YouTube video support
- [ ] Custom prompt templates
- [ ] Analytics dashboard

## ⚠️ Legal Disclaimer

- This bot uses unofficial WhatsApp automation (Venom-Bot)
- Not affiliated with Meta/WhatsApp
- Use responsibly and don't spam
- For educational purposes
- May violate WhatsApp ToS if abused

## 🆘 Support

Issues? Check:

1. Main project documentation
2. Venom-Bot docs: https://github.com/orkestral/venom
3. Your API logs in the main project terminal

## 📄 License

MIT - Same as parent project

---

Made with ❤️ as an extension to Reel2Notes

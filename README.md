# 🎬 Reel2Notes - AI-Powered Content Summarizer

Transform Instagram Reels, YouTube videos, blog posts, and PDFs into structured study notes using AI-powered summarization.

## ✨ Features

### 📱 Multi-Platform Support

- **🎬 Instagram Reels** - Convert viral reels into structured study notes
- **▶️ YouTube Videos** - Transform educational videos into actionable insights
- **📝 Blog Posts** - Extract key points from any article URL
- **📄 PDF Documents** - Generate study guides with flashcards & quiz questions

### � Modern UI/UX

- **Animated Background** - Beautiful floating orbs and particles with mouse tracking
- **Glassmorphism Effects** - Modern frosted glass design with backdrop blur
- **Smooth Animations** - Spring physics animations powered by Framer Motion
- **Responsive Design** - Works perfectly on desktop, tablet, and mobile
- **Interactive Sidebar** - Collapsible navigation with smooth transitions
- **Edge Illumination** - Glowing borders and hover effects
- **Dark Theme** - Optimized for comfortable viewing

### 🤖 AI-Powered Analysis

- **Structured Summaries** - Clear, organized content with:
  - Title & Brief Summary
  - Key Concepts & Takeaways
  - Tools & Resources mentioned
  - Step-by-step Instructions
  - Actionable Steps for students
  - Common Mistakes to avoid
  - Pro Tips & Best Practices
- **Flashcard Generation** (PDF) - Smart question-answer pairs
- **Quiz Questions** (PDF) - Multiple choice with explanations
- **Key Points Extraction** - Bullet-point highlights

### 💾 User Features

- **Real-time Processing** - Live status updates during analysis
- **Copy to Clipboard** - One-click copy of summaries
- **History Management** - Save and review previous summaries
- **File Upload** - Drag & drop PDF support (up to 10MB)
- **Error Handling** - Clear error messages and recovery options

### 🔒 Privacy & Performance

- **Local Processing** - Content analyzed securely
- **No API Costs** - 100% free to use
- **Fast Analysis** - 2-5 minutes average processing
- **Temporary Storage** - Files auto-deleted after processing

## 🛠 Tech Stack

### Frontend

- **Next.js 16.0.1** - React framework with App Router
- **React 19.2.0** - Latest React with TypeScript
- **TypeScript 5** - Type-safe development
- **Tailwind CSS 4** - Utility-first CSS framework
- **Framer Motion** - Animation library with spring physics
- **Lucide React** - Beautiful icon library

### Backend & AI

- **Next.js API Routes** - Serverless API endpoints
- **yt-dlp** - Video downloader for Instagram/YouTube
- **FFmpeg** - Media processing and audio extraction
- **OpenAI Whisper** - Speech-to-text transcription
- **Ollama (Llama3)** - Local LLM for summarization
- **Gemini/Groq API** - Cloud AI alternatives
- **pdf2json** - PDF parsing and text extraction

### Development Tools

- **ESLint** - Code linting
- **PostCSS** - CSS processing
- **Git** - Version control

## 🎨 UI Components

### Layout System

- **AnimatedBackground** - Dynamic particle system with floating orbs
- **Sidebar Navigation** - Fixed position with spring animations
- **Responsive Grid** - Mobile-first responsive design
- **Z-Index Layers** - Proper stacking contexts (Background: z-0, Content: z-20, Sidebar: z-50)

### Animation Features

- **Spring Physics** - Natural motion (stiffness: 300-500, damping: 20-30)
- **Fade-in Effects** - Smooth page transitions
- **Hover Animations** - Interactive button and card effects
- **Staggered Motion** - Sequential animations with delays
- **Glow Effects** - Dynamic edge illumination

### Design System

- **Color Palette**:
  - Instagram Reels: Blue → Purple → Pink
  - YouTube: Red → Pink → Orange
  - Blog: Green → Emerald → Teal
  - PDF: Orange → Amber → Yellow
- **Typography**: Geist Sans & Geist Mono fonts
- **Spacing**: Consistent 4px grid system
- **Borders**: Glassmorphism with white/10 opacity

## 📖 Usage

### 🎬 Instagram Reels

1. Copy an Instagram Reel URL (`https://www.instagram.com/reel/...`)
2. Paste into the input field on `/app` page
3. Click "Summarize"
4. Wait 1-3 minutes for processing
5. View structured summary with concepts, tools, steps, and tips

### ▶️ YouTube Videos

1. Copy a YouTube video URL (`https://www.youtube.com/watch?v=...`)
2. Navigate to `/app/youtube`
3. Paste URL and click "Summarize"
4. Get transcription and AI-generated summary
5. Copy or save results

### 📝 Blog Posts

1. Copy any blog/article URL
2. Go to `/app/blog` page
3. Paste URL and submit
4. Receive structured summary with:
   - Key Takeaways
   - Tools & Resources
   - Actionable Steps
   - Common Mistakes
   - Pro Tips

### 📄 PDF Documents

1. Navigate to `/app/pdf`
2. Drag & drop PDF file (max 10MB) or click to browse
3. Upload and wait for processing
4. Get comprehensive study guide with:
   - Summary notes
   - Flashcards (Q&A pairs)
   - Quiz questions with explanations
   - Key concepts

## 🚀 Installation & Setup

### Prerequisites

- **Node.js 18+**
- **Python 3.8+** (for Whisper)
- **yt-dlp** (video downloader)
- **FFmpeg** (audio extraction)
- **OpenAI Whisper** (transcription)
- **Ollama** (optional, for local LLM)

### Quick Start

1. **Clone the repository**

```bash
git clone <repository-url>
cd reel2notes
```

2. **Install Node.js dependencies**

```bash
npm install
```

3. **Install system dependencies**

**macOS:**

```bash
brew install yt-dlp ffmpeg
pip install openai-whisper
```

**Windows:**

```powershell
choco install yt-dlp ffmpeg
pip install openai-whisper
```

**Linux:**

```bash
sudo apt-get install ffmpeg
pip install yt-dlp openai-whisper
```

4. **Optional: Install Ollama for local LLM**

```bash
curl https://ollama.ai/install.sh | sh
ollama pull llama3
ollama serve  # Keep this running in separate terminal
```

5. **Run the development server**

```bash
npm run dev
```

6. **Open in browser**

```
http://localhost:3000
```

## 🧠 How It Works

### Instagram Reels & YouTube

```
User submits URL
    ↓
Download video with yt-dlp
    ↓
Extract audio with FFmpeg (16kHz mono WAV)
    ↓
Transcribe with Whisper
    ↓
Generate summary with AI (Gemini/Groq/Ollama)
    ↓
Parse & format structured output
    ↓
Display results with copy/save options
```

### Blog Posts

```
User submits article URL
    ↓
Fetch and parse HTML content
    ↓
Extract main text content
    ↓
Send to AI for analysis
    ↓
Generate structured summary
    ↓
Display with key sections
```

### PDF Documents

```
User uploads PDF file
    ↓
Parse PDF with pdf2json
    ↓
Extract text from all pages
    ↓
Generate study materials with AI
    ↓
Create flashcards & quiz questions
    ↓
Display comprehensive study guide
```

## 🗂 Project Structure

```
reel2notes/
├── app/
│   ├── api/
│   │   ├── download/
│   │   │   └── route.ts              # Download Instagram/YouTube videos
│   │   ├── summarize/
│   │   │   └── route.ts              # Video summarization pipeline
│   │   ├── blog/
│   │   │   └── summarize/route.ts    # Blog post analysis
│   │   └── pdf/
│   │       └── summarize/route.ts    # PDF processing & study guide generation
│   ├── app/
│   │   ├── layout.tsx                # App layout with Sidebar & AnimatedBackground
│   │   ├── page.tsx                  # Instagram Reels page
│   │   ├── youtube/page.tsx          # YouTube summarizer
│   │   ├── blog/page.tsx             # Blog post summarizer
│   │   └── pdf/page.tsx              # PDF study guide generator
│   ├── landing/
│   │   └── page.tsx                  # Landing page (alternative)
│   ├── globals.css                   # Global styles & custom gradients
│   ├── layout.tsx                    # Root layout
│   └── page.tsx                      # Main landing page
├── components/
│   ├── AnimatedBackground.tsx        # Floating orbs & particles
│   └── Sidebar.tsx                   # Navigation sidebar
├── utils/
│   ├── audioExtractor.ts             # FFmpeg wrapper
│   ├── downloader.ts                 # yt-dlp wrapper
│   ├── prompt.ts                     # AI prompts & parsing
│   ├── transcribe.ts                 # Whisper wrapper
│   └── whisper.py                    # Python Whisper script
├── lib/
│   └── summarize.ts                  # AI summarization logic
├── temp/                             # Temporary files (auto-cleaned)
├── docs/
│   ├── INSTALL.md                    # Installation guide
│   ├── QUICKSTART.md                 # Quick start guide
│   ├── TESTING.md                    # Testing documentation
│   └── PROJECT_SUMMARY.md            # Project overview
├── .gitignore                        # Git ignore rules
├── package.json                      # Node dependencies
├── requirements.txt                  # Python dependencies
├── tsconfig.json                     # TypeScript config
├── next.config.ts                    # Next.js config
├── tailwind.config.ts                # Tailwind CSS config
├── postcss.config.mjs                # PostCSS config
└── README.md                         # This file
```

## 🎨 Key Components

### Frontend Components

**AnimatedBackground** (`components/AnimatedBackground.tsx`)

- Fixed position background layer (z-0)
- Floating animated orbs with blur effects
- Particle system with random movement
- Mouse tracking interactive light
- Gradient mesh overlay
- SSR-safe with mounted state check

**Sidebar** (`components/Sidebar.tsx`)

- Fixed left sidebar (z-50)
- Collapsible with spring animations
- 4 navigation links with gradient colors
- Active state indicators
- Emoji icons with scale animations
- Glassmorphism effects

**Page Layouts** (`app/app/*/page.tsx`)

- Container with z-20 for visibility
- Hero sections with animated badges
- Stats displays with color-coded metrics
- Form inputs with glassmorphism
- Results display with structured sections
- Copy to clipboard functionality

### Backend API Routes

**Video Processing** (`api/download/`, `api/summarize/`)

- URL validation
- yt-dlp video download
- FFmpeg audio extraction
- Whisper transcription
- AI summarization
- Cleanup & error handling

**Blog Analysis** (`api/blog/summarize/`)

- URL fetching
- HTML parsing
- Content extraction
- AI-powered analysis
- Structured output

**PDF Processing** (`api/pdf/summarize/`)

- File upload handling
- PDF text extraction with pdf2json
- Study guide generation
- Flashcard creation
- Quiz question generation

## ⚙️ Configuration

### Change Whisper Model

Edit `utils/whisper.py`:

```python
model = whisper.load_model("base")  # Options: tiny, base, small, medium, large
```

### Change Ollama Model

Edit `app/api/summarize/route.ts`:

```typescript
"model": "llama3"  // Options: llama3, mistral, phi3, etc.
```

### Adjust Audio Settings

Edit `utils/audioExtractor.js`:

```javascript
-ar 16000  // Sample rate (16000 Hz recommended for Whisper)
-ac 1      // Channels (1 = mono)
```

## 🐛 Troubleshooting

### Common Issues

**"yt-dlp not found"**

- Install: `pip install yt-dlp` or `brew install yt-dlp`
- Verify: `yt-dlp --version`

**"FFmpeg not found"**

- macOS: `brew install ffmpeg`
- Windows: Download from [ffmpeg.org](https://ffmpeg.org)
- Linux: `sudo apt-get install ffmpeg`

**"Whisper error"**

- Install: `pip install openai-whisper`
- Check Python PATH
- Try smaller model: `tiny` or `base`
- First run downloads model (~140MB)

**"Ollama connection refused"**

- Start server: `ollama serve`
- Verify: `curl http://localhost:11434/api/tags`
- Pull model: `ollama pull llama3`

**"Invalid Instagram URL"**

- Format: `https://www.instagram.com/reel/...`
- Test URL in browser first
- Try different reel if persistent

**"Text not visible / Gradient issues"**

- Hard refresh: `Ctrl+Shift+R` or `Cmd+Shift+R`
- Clear browser cache
- Update to latest version

**Build/Compilation Errors**

- Clear cache: `rm -rf .next node_modules`
- Reinstall: `npm install`
- Check Node version: `node --version` (need 18+)
- Check TypeScript: `npx tsc --version`

**Animation/Performance Issues**

- Reduce particle count in `AnimatedBackground.tsx`
- Disable animations by removing Framer Motion components
- Check browser GPU acceleration enabled

**PDF Upload Issues**

- Max file size: 10MB
- Only PDF files accepted
- Try different PDF if corrupted
- Check browser console for errors

## 🚀 Deployment

### Frontend Only (Vercel)

- Deploy Next.js app to Vercel
- **Note**: Backend features won't work without local server

### Full Stack (Self-hosted)

- Run Next.js with: `npm run build && npm start`
- Keep Ollama server running: `ollama serve`
- Ensure all tools are installed on server

## 📝 License

MIT License - Feel free to use and modify!

## 🙏 Acknowledgments

- **yt-dlp** - Video downloader
- **OpenAI Whisper** - Speech recognition
- **Ollama** - Local LLM runner
- **FFmpeg** - Audio processing

## 💡 Future Improvements

- [ ] Support for TikTok/YouTube videos
- [ ] Multiple language support
- [ ] Export to PDF/Markdown
- [ ] Video timestamps in summary
- [ ] Custom prompt templates
- [ ] Batch processing

## 🤝 Contributing

Contributions welcome! Feel free to submit issues or PRs.

## ⚠️ Important Notes

- **All processing happens locally** - No data sent to cloud
- **Free tools only** - No API costs
- **Requires Ollama running** - Keep `ollama serve` active
- **Temporary files** - Deleted after processing
- **Privacy** - All data stays on your machine

---

Made with ❤️ using free, open-source tools

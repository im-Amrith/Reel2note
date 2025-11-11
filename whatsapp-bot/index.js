/**
 * Reel2Notes WhatsApp Bot
 * Integrates with your existing Next.js API to provide WhatsApp-based reel summarization
 */

import venom from 'venom-bot';
import axios from 'axios';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenv.config();

const API_BASE_URL = process.env.API_BASE_URL || 'http://localhost:3000';
const BOT_NAME = process.env.BOT_NAME || 'Reel2Notes Bot';
const BOT_SESSION = process.env.BOT_SESSION || 'reel-bot-session';

// Store processing state to avoid duplicate requests
const processingUsers = new Set();

/**
 * Start the WhatsApp bot
 */
venom
  .create({
    session: BOT_SESSION,
    headless: false, // IMPORTANT: Must be false for first login to scan QR code! Change to 'new' after successful login
    useChrome: true,
    logQR: true, // Show QR code in terminal
    browserArgs: ['--no-sandbox', '--disable-setuid-sandbox'],
    disableWelcome: true,
    updatesLog: false,
    autoClose: 60000, // Auto close after 60 seconds of inactivity
    disableSpins: true, // Disable loading spinners for cleaner output
  },
  // QR Code callback
  (base64Qr, asciiQR) => {
    console.log('\n📱 ================================');
    console.log('SCAN THIS QR CODE WITH WHATSAPP:');
    console.log('================================\n');
    console.log(asciiQR);
    console.log('\n================================');
    console.log('Open WhatsApp > Settings > Linked Devices > Link a Device');
    console.log('================================\n');
  },
  // Status callback
  (statusSession) => {
    console.log(`📊 Status: ${statusSession}`);
  })
  .then((client) => startBot(client))
  .catch((error) => {
    console.error('❌ Error starting bot:', error);
    process.exit(1);
  });

/**
 * Bot initialization and message handler
 */
async function startBot(client) {
  console.log('🎉 ================================');
  console.log(`✅ ${BOT_NAME} is ready!`);
  console.log('📱 Send a message to this WhatsApp account to test!');
  console.log('🎉 ================================\n');

  // Test that client is working
  console.log('🔧 Testing WhatsApp connection...');
  try {
    const hostDevice = await client.getHostDevice();
    console.log(`✅ Connected to: ${hostDevice.phone.wa_version}`);
    console.log(`✅ Phone: ${hostDevice.phone.device_manufacturer} ${hostDevice.phone.device_model}`);
  } catch (error) {
    console.log('⚠️  Could not get device info:', error.message);
  }

  // Handle incoming messages with better error handling
  client.onMessage(async (message) => {
    try {
      // Log ALL messages for debugging
      console.log('\n🔔 ============ NEW MESSAGE ============');
      console.log(`   From: ${message.from}`);
      console.log(`   Chat ID: ${message.chatId}`);
      console.log(`   Is Group: ${message.isGroupMsg}`);
      console.log(`   Type: ${message.type}`);
      console.log(`   Body: ${message.body}`);
      console.log(`   Timestamp: ${new Date().toISOString()}`);
      console.log('========================================\n');
      
      // Ignore group messages
      if (message.isGroupMsg) {
        console.log('   ⚠️  Ignoring group message');
        return;
      }

      // Only handle text messages
      if (message.type !== 'chat') {
        console.log(`   ⚠️  Ignoring non-text message (type: ${message.type})`);
        return;
      }

      const userId = message.from;
      const text = message.body.trim();

      console.log(`📩 Processing message from ${message.chatId}: ${text.substring(0, 50)}...`);

      // Check if already processing for this user
      if (processingUsers.has(userId)) {
        await client.sendText(
          userId,
          '⏳ Still processing your previous request. Please wait...'
        );
        return;
      }

      // Check for Instagram Reel link
      if (isInstagramReelLink(text)) {
        await handleReelRequest(client, userId, text);
      } else if (text.toLowerCase().includes('help')) {
        await sendHelpMessage(client, userId);
      } else if (text.toLowerCase().includes('status')) {
        await sendStatusMessage(client, userId);
      } else {
        await sendWelcomeMessage(client, userId);
      }
    } catch (error) {
      console.error('❌ Error handling message:', error);
    }
  });

  // Backup: Listen to ALL message events for debugging
  client.onAnyMessage(async (message) => {
    console.log(`\n🔊 [ANY MESSAGE] Type: ${message.type} | From: ${message.from} | isGroupMsg: ${message.isGroupMsg}`);
  });

  // Handle bot status
  client.onStateChange((state) => {
    console.log(`📊 Bot state: ${state}`);
    if (state === 'CONFLICT' || state === 'UNPAIRED') {
      console.log('⚠️  Phone disconnected. Please scan QR code again.');
    }
  });
}

/**
 * Check if text contains an Instagram Reel link
 */
function isInstagramReelLink(text) {
  const patterns = [
    /instagram\.com\/reel\//i,
    /instagram\.com\/p\//i,
    /instagram\.com\/tv\//i,
    /instagr\.am\/reel\//i,
  ];
  return patterns.some((pattern) => pattern.test(text));
}

/**
 * Extract Instagram URL from text
 */
function extractInstagramUrl(text) {
  const urlMatch = text.match(/(https?:\/\/[^\s]+)/);
  if (urlMatch) return urlMatch[0];
  
  // Try to construct URL if just the shortcode
  const shortcodeMatch = text.match(/instagram\.com\/(reel|p|tv)\/([A-Za-z0-9_-]+)/);
  if (shortcodeMatch) {
    return `https://www.instagram.com/${shortcodeMatch[1]}/${shortcodeMatch[2]}/`;
  }
  
  return text;
}

/**
 * Handle Instagram Reel summarization request
 */
async function handleReelRequest(client, userId, text) {
  processingUsers.add(userId);

  try {
    const url = extractInstagramUrl(text);
    
    // Send initial message
    await client.sendText(
      userId,
      '🎬 *Processing your Instagram Reel...*\n\n' +
      '⏳ This may take 1-2 minutes:\n' +
      '1️⃣ Downloading video\n' +
      '2️⃣ Extracting audio\n' +
      '3️⃣ Transcribing content\n' +
      '4️⃣ Generating AI summary\n\n' +
      '_Please wait..._'
    );

    console.log(`🎯 Processing reel: ${url}`);

    // Call your existing Next.js API
    const response = await axios.post(
      `${API_BASE_URL}/api/summarize`,
      { url },
      {
        timeout: 180000, // 3 minutes timeout
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    const { title, summary, transcript } = response.data;

    // Format the summary for WhatsApp
    const formattedSummary = formatSummaryForWhatsApp(title, summary);

    // Send the summary
    await client.sendText(userId, formattedSummary);

    // Optionally send transcript as a separate message
    if (transcript && transcript.length < 2000) {
      await client.sendText(
        userId,
        `📝 *Full Transcript:*\n\n${transcript}\n\n_Use "help" for more commands_`
      );
    }

    console.log(`✅ Successfully processed reel for ${userId}`);
  } catch (error) {
    console.error('❌ Error processing reel:', error.message);

    let errorMessage = '❌ *Failed to process reel*\n\n';
    
    if (error.response?.status === 500) {
      errorMessage += '🔧 Server error. The API might be down or experiencing issues.\n\n';
    } else if (error.code === 'ECONNABORTED') {
      errorMessage += '⏱️ Request timeout. The reel might be too long or server is slow.\n\n';
    } else if (error.response?.data?.error) {
      errorMessage += `⚠️ ${error.response.data.error}\n\n`;
    } else {
      errorMessage += '⚠️ An unexpected error occurred.\n\n';
    }
    
    errorMessage += '_Make sure the Instagram link is valid and try again._\n\n';
    errorMessage += 'Need help? Send "help"';

    await client.sendText(userId, errorMessage);
  } finally {
    processingUsers.delete(userId);
  }
}

/**
 * Format summary for WhatsApp with proper markdown
 */
function formatSummaryForWhatsApp(title, summary) {
  let message = `📚 *${title}*\n\n`;

  // Main Concept
  if (summary.concept) {
    message += `💡 *Concept:*\n${summary.concept}\n\n`;
  }

  // Key Takeaway
  if (summary.keyTakeaway) {
    message += `🔑 *Key Takeaway:*\n${summary.keyTakeaway}\n\n`;
  }

  // Tools & Resources
  if (summary.toolsAndResources && summary.toolsAndResources.length > 0) {
    message += `🛠️ *Tools & Resources:*\n`;
    summary.toolsAndResources.forEach((tool, i) => {
      message += `${i + 1}. ${tool}\n`;
    });
    message += '\n';
  }

  // Actionable Steps
  if (summary.actionableSteps && summary.actionableSteps.length > 0) {
    message += `✅ *Actionable Steps:*\n`;
    summary.actionableSteps.forEach((step, i) => {
      message += `${i + 1}. ${step}\n`;
    });
    message += '\n';
  }

  // Clarification Notes
  if (summary.clarificationNotes && summary.clarificationNotes.length > 0) {
    message += `💡 *Why Each Step Matters:*\n`;
    summary.clarificationNotes.forEach((note, i) => {
      message += `${i + 1}. ${note}\n`;
    });
    message += '\n';
  }

  // Common Mistakes
  if (summary.commonMistakes && summary.commonMistakes.length > 0) {
    message += `⚠️ *Common Mistakes:*\n`;
    summary.commonMistakes.forEach((mistake, i) => {
      message += `• ${mistake}\n`;
    });
    message += '\n';
  }

  // Pro Tips
  if (summary.proTips && summary.proTips.length > 0) {
    message += `🔥 *Pro Tips:*\n`;
    summary.proTips.forEach((tip, i) => {
      message += `• ${tip}\n`;
    });
    message += '\n';
  }

  message += '━━━━━━━━━━━━━━━━\n';
  message += '💬 Send another reel link or "help" for commands';

  return message;
}

/**
 * Send welcome message
 */
async function sendWelcomeMessage(client, userId) {
  const message = `
👋 *Welcome to ${BOT_NAME}!*

I can summarize Instagram Reels into actionable study notes!

📌 *How to use:*
1️⃣ Send me an Instagram Reel link
2️⃣ Wait 1-2 minutes for processing
3️⃣ Get your detailed summary!

🔗 *Supported links:*
• instagram.com/reel/...
• instagram.com/p/...
• instagram.com/tv/...

💡 *Commands:*
• Send "help" - Show this message
• Send "status" - Check bot status

🎯 *Try it now!* Send me a reel link.
  `.trim();

  await client.sendText(userId, message);
}

/**
 * Send help message
 */
async function sendHelpMessage(client, userId) {
  const message = `
📖 *${BOT_NAME} - Help*

🎬 *What I do:*
I analyze Instagram Reels and create detailed study notes with:
• Main concept explanation
• Step-by-step instructions
• Key takeaways
• Common mistakes
• Pro tips

🔧 *How to use:*
1. Copy an Instagram Reel link
2. Send it to me
3. Wait for your summary!

⏱️ *Processing time:* 1-2 minutes

🔗 *Example links:*
https://instagram.com/reel/ABC123/
https://instagram.com/p/XYZ789/

💬 *Commands:*
• "help" - Show this message
• "status" - Check if bot is working

⚡ *Powered by:*
• AssemblyAI (transcription)
• Gemini/Groq (AI summary)
• Your Reel2Notes API

🚀 Ready to learn? Send a reel link!
  `.trim();

  await client.sendText(userId, message);
}

/**
 * Send status message
 */
async function sendStatusMessage(client, userId) {
  try {
    // Check API health
    const response = await axios.get(`${API_BASE_URL}/api/health`, {
      timeout: 5000,
    }).catch(() => null);

    const apiStatus = response ? '✅ Online' : '❌ Offline';
    const processingCount = processingUsers.size;

    const message = `
📊 *Bot Status*

🤖 WhatsApp Bot: ✅ Online
🌐 API Server: ${apiStatus}
⏳ Processing: ${processingCount} request(s)

🔗 API Endpoint: ${API_BASE_URL}

${apiStatus === '✅ Online' 
  ? '✅ Everything is working! Send a reel link to get started.'
  : '⚠️ API server is offline. Please check if your Next.js app is running on ' + API_BASE_URL
}
    `.trim();

    await client.sendText(userId, message);
  } catch (error) {
    await client.sendText(
      userId,
      '❌ Could not check status. Please try again later.'
    );
  }
}

// Handle process termination
process.on('SIGINT', () => {
  console.log('\n👋 Shutting down bot...');
  process.exit(0);
});

process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught exception:', error);
});

process.on('unhandledRejection', (error) => {
  console.error('❌ Unhandled rejection:', error);
});

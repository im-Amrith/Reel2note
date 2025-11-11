/**
 * Transcription Service with Multiple Providers
 * 1. Groq Whisper (Primary) - ULTRA FAST! 2-5 seconds ⚡
 * 2. Deepgram (Fallback) - Fast cloud transcription
 * 3. AssemblyAI (Last Resort) - Slower but very accurate
 */

/**
 * Main transcription function with automatic fallback
 * Priority: Groq Whisper → Deepgram → AssemblyAI
 * @param audioBuffer - Audio file as Buffer
 * @returns Transcription text
 */
export async function transcribe(audioBuffer: Buffer): Promise<string> {
  // Check if API keys are configured
  const groqKey = process.env.GROQ_API_KEY;
  const deepgramKey = process.env.DEEPGRAM_API_KEY;
  const assemblyKey = process.env.ASSEMBLYAI_API_KEY;
  
  if (!groqKey && !deepgramKey && !assemblyKey) {
    throw new Error(
      'No transcription API keys found. Please set at least one in your .env.local file:\n\n' +
      'Get your free API keys:\n' +
      '- Groq (FASTEST!): https://console.groq.com/keys\n' +
      '- Deepgram: https://console.deepgram.com/signup\n' +
      '- AssemblyAI: https://www.assemblyai.com/dashboard/signup'
    );
  }

  // Try Groq Whisper first (FASTEST - 2-5 seconds!)
  try {
    if (groqKey) {
      console.log('⚡ Attempting transcription with Groq Whisper (ultra-fast)...');
      const startTime = Date.now();
      const result = await groqWhisper(audioBuffer);
      const duration = ((Date.now() - startTime) / 1000).toFixed(1);
      console.log(`✅ Groq Whisper completed in ${duration}s!`);
      return result;
    }
  } catch (error) {
    console.warn('⚠️  Groq Whisper failed, trying Deepgram...', error);
  }
  
  // Try Deepgram (Fast - 5-15 seconds)
  try {
    if (deepgramKey) {
      console.log('⚡ Attempting transcription with Deepgram...');
      const startTime = Date.now();
      const result = await deepgram(audioBuffer);
      const duration = ((Date.now() - startTime) / 1000).toFixed(1);
      console.log(`✅ Deepgram completed in ${duration}s!`);
      return result;
    }
  } catch (deepgramError) {
    console.warn('⚠️  Deepgram failed, trying AssemblyAI...', deepgramError);
  }
  
  // Try AssemblyAI (Slow but accurate - 60-90 seconds)
  try {
    if (assemblyKey) {
      console.log('⏳ Attempting transcription with AssemblyAI (slower but accurate)...');
      const startTime = Date.now();
      const result = await assemblyAI(audioBuffer);
      const duration = ((Date.now() - startTime) / 1000).toFixed(1);
      console.log(`✅ AssemblyAI completed in ${duration}s!`);
      return result;
    }
  } catch (assemblyError) {
    console.error('❌ AssemblyAI failed:', assemblyError);
  }
  
  throw new Error(
    'All transcription services failed. Please check your API keys:\n' +
    `- Groq key ${groqKey ? 'is set' : 'is missing'}\n` +
    `- Deepgram key ${deepgramKey ? 'is set' : 'is missing'}\n` +
    `- AssemblyAI key ${assemblyKey ? 'is set' : 'is missing'}\n\n` +
    'Make sure your API keys are valid and have sufficient credits.'
  );
}

/**
 * Groq Whisper transcription (PRIMARY - ULTRA FAST!)
 * Uses Groq's optimized Whisper Large v3 model
 * Speed: 2-5 seconds for 1-minute audio ⚡
 * @param audioBuffer - Audio file as Buffer
 * @returns Transcription text
 */
async function groqWhisper(audioBuffer: Buffer): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY;
  
  if (!apiKey) {
    throw new Error('GROQ_API_KEY not configured');
  }

  console.log('Step 1: Preparing audio for Groq Whisper...');
  
  // Use axios for better multipart/form-data handling
  const axios = (await import('axios')).default;
  const FormData = (await import('form-data')).default;
  const formData = new FormData();
  
  formData.append('file', audioBuffer, {
    filename: 'audio.wav',
    contentType: 'audio/wav',
  });
  formData.append('model', 'whisper-large-v3');
  formData.append('response_format', 'json');
  formData.append('temperature', '0'); // More deterministic output

  console.log('Step 2: Sending to Groq API...');
  
  const response = await axios.post(
    'https://api.groq.com/openai/v1/audio/transcriptions',
    formData,
    {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        ...formData.getHeaders()
      },
      maxContentLength: Infinity,
      maxBodyLength: Infinity
    }
  );

  const data = response.data;
  
  if (!data.text) {
    throw new Error('No transcript in Groq response');
  }

  console.log(`✅ Groq Whisper transcription completed!`);
  console.log(`Transcript length: ${data.text.length} characters`);
  
  return data.text;
}

/**
 * AssemblyAI transcription (FALLBACK - Slower but accurate)
 * @param audioBuffer - Audio file as Buffer
 * @returns Transcription text
 */
async function assemblyAI(audioBuffer: Buffer): Promise<string> {
  const apiKey = process.env.ASSEMBLYAI_API_KEY;
  
  if (!apiKey) {
    throw new Error('ASSEMBLYAI_API_KEY not configured');
  }

  console.log('Step 1: Uploading audio to AssemblyAI...');
  
  // Step 1: Upload audio file
  const uploadResponse = await fetch('https://api.assemblyai.com/v2/upload', {
    method: 'POST',
    headers: {
      authorization: apiKey,
      'Content-Type': 'application/octet-stream'
    },
    body: new Uint8Array(audioBuffer)
  });

  if (!uploadResponse.ok) {
    throw new Error(`Upload failed: ${uploadResponse.statusText}`);
  }

  const uploadData = await uploadResponse.json();
  const audioUrl = uploadData.upload_url;
  
  console.log('Step 2: Requesting transcription...');
  
  // Step 2: Request transcription
  const transcriptResponse = await fetch('https://api.assemblyai.com/v2/transcript', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: apiKey
    },
    body: JSON.stringify({
      audio_url: audioUrl,
      language_detection: true // Auto-detect language
    })
  });

  if (!transcriptResponse.ok) {
    throw new Error(`Transcription request failed: ${transcriptResponse.statusText}`);
  }

  const transcriptData = await transcriptResponse.json();
  const transcriptId = transcriptData.id;
  
  console.log('Step 3: Polling for completion...');
  
  // Step 3: Poll for completion
  let result;
  let attempts = 0;
  const maxAttempts = 60; // 3 minutes max (60 * 3s)
  
  do {
    await new Promise(resolve => setTimeout(resolve, 3000)); // Wait 3 seconds
    
    const pollResponse = await fetch(
      `https://api.assemblyai.com/v2/transcript/${transcriptId}`,
      {
        headers: { authorization: apiKey }
      }
    );
    
    if (!pollResponse.ok) {
      throw new Error(`Polling failed: ${pollResponse.statusText}`);
    }
    
    result = await pollResponse.json();
    
    attempts++;
    if (attempts >= maxAttempts) {
      throw new Error('Transcription timeout');
    }
    
    console.log(`Polling... Status: ${result.status}`);
    
  } while (result.status !== 'completed' && result.status !== 'error');

  if (result.status === 'error') {
    throw new Error(`AssemblyAI error: ${result.error}`);
  }

  console.log('AssemblyAI transcription completed!');
  return result.text;
}

/**
 * Deepgram transcription (fallback)
 * @param audioBuffer - Audio file as Buffer
 * @returns Transcription text
 */
async function deepgram(audioBuffer: Buffer): Promise<string> {
  const apiKey = process.env.DEEPGRAM_API_KEY;
  
  if (!apiKey) {
    throw new Error('DEEPGRAM_API_KEY not configured');
  }

  console.log('Transcribing with Deepgram...');
  
  const response = await fetch(
    'https://api.deepgram.com/v1/listen?model=nova-2&smart_format=true',
    {
      method: 'POST',
      headers: {
        'Authorization': `Token ${apiKey}`,
        'Content-Type': 'audio/wav'
      },
      body: new Uint8Array(audioBuffer)
    }
  );

  if (!response.ok) {
    throw new Error(`Deepgram failed: ${response.statusText}`);
  }

  const data = await response.json();
  const transcript = data.results?.channels?.[0]?.alternatives?.[0]?.transcript;

  if (!transcript) {
    throw new Error('No transcript in Deepgram response');
  }

  console.log('Deepgram transcription completed!');
  return transcript;
}

/**
 * Helper: Transcribe from file path (legacy support)
 * @param audioPath - Path to audio file
 * @returns Transcription text
 */
export async function transcribeFromFile(audioPath: string): Promise<string> {
  const fs = await import('fs/promises');
  const audioBuffer = await fs.readFile(audioPath);
  return transcribe(audioBuffer);
}

/**
 * API Route: Download, Transcribe, and Summarize Instagram Reel
 * POST /api/summarize
 * Body: { url: string }
 */

import { NextRequest, NextResponse } from 'next/server';
import { downloadViaRapidAPI, downloadVideoBuffer } from '@/utils/rapidApiDownloader';
import { toAudioWAV } from '@/lib/ffmpeg';
import { transcribe } from '@/lib/transcribe';
import { summarize } from '@/lib/summarize';

/**
 * Main orchestrator: Download → Extract Audio → Transcribe → Summarize
 * All operations are buffer-based (no temp files until necessary)
 */

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();

    if (!url) {
      return NextResponse.json(
        { error: 'URL is required' },
        { status: 400 }
      );
    }

    // Validate Instagram URL
    if (!url.includes('instagram.com')) {
      return NextResponse.json(
        { error: 'Invalid Instagram URL' },
        { status: 400 }
      );
    }

    console.log(`Processing reel from: ${url}`);

    // Step 1: Download reel via RapidAPI
    console.log('Step 1: Downloading reel via RapidAPI...');
    const apiKey = process.env.RAPID_API_KEY;
    
    if (!apiKey) {
      return NextResponse.json(
        { error: 'RapidAPI key not configured' },
        { status: 500 }
      );
    }

    const { videoUrl, title } = await downloadViaRapidAPI(url, apiKey);
    
    // Step 2: Download the video buffer (in memory, no file!)
    console.log('Step 2: Downloading video buffer...');
    const videoBuffer = await downloadVideoBuffer(videoUrl);
    console.log(`Video downloaded: ${videoBuffer.length} bytes`);

    // Step 3: Extract audio using FFmpeg (buffer to buffer, no files!)
    console.log('Step 3: Extracting audio from video buffer...');
    const audioBuffer = await toAudioWAV(videoBuffer);
    console.log(`Audio extracted: ${audioBuffer.length} bytes`);

    // Step 4: Transcribe with cloud service (AssemblyAI/Deepgram) or local Whisper
    console.log('Step 4: Transcribing audio...');
    const transcript = await transcribe(audioBuffer);
    console.log(`Transcript received: ${transcript.length} characters`);

    // Step 5: Summarize with AI (Gemini/Groq)
    console.log('Step 5: Summarizing with AI...');
    const summary = await summarize(transcript);

    console.log('Successfully processed reel!');

    return NextResponse.json({
      success: true,
      title,
      transcript,
      summary
    });
  } catch (error) {
    console.error('Summarize API error:', error);

    const message = error instanceof Error ? error.message : 'Failed to process reel';
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}


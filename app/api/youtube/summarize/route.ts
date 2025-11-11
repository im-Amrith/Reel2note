import { NextRequest, NextResponse } from 'next/server';
import { transcribe } from '@/lib/transcribe';
import { summarize } from '@/lib/summarize';
import { exec } from 'child_process';
import { promisify } from 'util';
import { unlink, mkdir } from 'fs/promises';
import { join } from 'path';
import { tmpdir } from 'os';

const execAsync = promisify(exec);

/**
 * Download YouTube video and extract audio using yt-dlp
 */
async function downloadYouTubeAudio(url: string): Promise<Buffer> {
  const tempDir = join(tmpdir(), 'reel2notes-youtube');
  await mkdir(tempDir, { recursive: true });
  
  const timestamp = Date.now();
  const videoPath = join(tempDir, `video-${timestamp}.%(ext)s`);
  const audioPath = join(tempDir, `audio-${timestamp}.wav`);
  
  try {
    console.log('Downloading YouTube audio with yt-dlp...');
    
    // Use yt-dlp to download and convert directly to WAV
    // This is more reliable than downloading video then converting
    await execAsync(
      `yt-dlp -f "bestaudio/best" --extract-audio --audio-format wav --audio-quality 0 -o "${audioPath}" "${url}"`
    );
    
    console.log('Audio downloaded successfully');
    
    // Read the audio file
    const fs = await import('fs/promises');
    const audioBuffer = await fs.readFile(audioPath);
    
    console.log(`Audio file size: ${audioBuffer.length} bytes`);
    
    // Clean up
    await unlink(audioPath);
    
    return audioBuffer;
  } catch (error) {
    // Clean up on error
    try {
      const fs = await import('fs/promises');
      const files = await fs.readdir(tempDir);
      for (const file of files) {
        if (file.includes(timestamp.toString())) {
          await unlink(join(tempDir, file));
        }
      }
    } catch {}
    
    throw error;
  }
}

/**
 * Get YouTube video title using yt-dlp
 */
async function getYouTubeTitle(url: string): Promise<string> {
  try {
    const { stdout } = await execAsync(`yt-dlp --get-title "${url}"`);
    return stdout.trim() || 'YouTube Video';
  } catch (error) {
    console.error('Failed to get video title:', error);
    return 'YouTube Video';
  }
}

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();

    if (!url || !url.includes('youtube.com') && !url.includes('youtu.be')) {
      return NextResponse.json(
        { error: 'Invalid YouTube URL. Please provide a valid YouTube video link.' },
        { status: 400 }
      );
    }

    console.log('Processing YouTube video from:', url);

    // Step 1: Get video title
    console.log('Step 1: Getting video title...');
    const title = await getYouTubeTitle(url);
    console.log(`Title: ${title}`);

    // Step 2: Download video and extract audio
    console.log('Step 2: Downloading video and extracting audio...');
    const audioBuffer = await downloadYouTubeAudio(url);
    console.log(`Audio extracted: ${audioBuffer.length} bytes`);

    // Step 3: Transcribe audio
    console.log('Step 3: Transcribing audio...');
    const transcript = await transcribe(audioBuffer);
    console.log(`Transcript received: ${transcript.length} characters`);

    // Step 4: Generate AI summary
    console.log('Step 4: Summarizing with AI...');
    const summary = await summarize(transcript);

    console.log('Successfully processed YouTube video!');

    return NextResponse.json({
      title,
      summary,
      transcript
    });

  } catch (error) {
    console.error('YouTube summarize API error:', error);
    
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    
    // Handle specific errors
    if (errorMessage.includes('yt-dlp')) {
      return NextResponse.json(
        { error: 'yt-dlp is not installed. Please install it to use YouTube summarization:\npip install yt-dlp\nor\nbrew install yt-dlp' },
        { status: 500 }
      );
    }
    
    if (errorMessage.includes('private') || errorMessage.includes('unavailable')) {
      return NextResponse.json(
        { error: 'Video is private, age-restricted, or unavailable. Please try a different public video.' },
        { status: 403 }
      );
    }
    
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}

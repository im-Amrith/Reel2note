/**
 * FFmpeg Audio Extraction Utility
 * Works with Buffers in memory (no file I/O required)
 * Uses bundled FFmpeg binary via ffmpeg-static (no system install needed)
 */

import ffmpegStatic from "ffmpeg-static";
import ffmpeg from "fluent-ffmpeg";
import { Readable, Writable } from "stream";
import path from "path";

// Set the path to the bundled FFmpeg binary
// Handle the path properly - ffmpeg-static returns a placeholder that needs to be resolved
let ffmpegPath: string;

if (ffmpegStatic) {
  // ffmpeg-static returns a path like "\ROOT\node_modules\ffmpeg-static\ffmpeg.exe"
  // We need to replace \ROOT\ with the actual node_modules location
  if (ffmpegStatic.includes('\\ROOT\\') || ffmpegStatic.includes('/ROOT/')) {
    // Find node_modules directory
    const nodeModulesPath = path.join(process.cwd(), 'node_modules', 'ffmpeg-static');
    ffmpegPath = path.join(nodeModulesPath, process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg');
  } else {
    ffmpegPath = path.resolve(ffmpegStatic);
  }
  
  console.log('Original ffmpeg-static path:', ffmpegStatic);
  console.log('Resolved FFmpeg path:', ffmpegPath);
  ffmpeg.setFfmpegPath(ffmpegPath);
} else {
  throw new Error('ffmpeg-static not found. Please run: npm install ffmpeg-static');
}

/**
 * Extract audio from video buffer and return as audio buffer
 * @param input - Video file as Buffer (MP4, etc.)
 * @returns Audio file as Buffer (MP3 format)
 */
export const toAudio = (input: Buffer): Promise<Buffer> =>
  new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    
    // Create readable stream from buffer
    const bufferStream = new Readable();
    bufferStream.push(input);
    bufferStream.push(null); // Signal end of stream

    // Create FFmpeg command
    const command = ffmpeg()
      .input(bufferStream)
      .inputFormat('mp4')
      .outputOptions([
        '-vn',                    // No video
        '-acodec libmp3lame',     // MP3 codec
        '-ar 16000',              // 16kHz sample rate (optimal for Whisper)
        '-ac 1',                  // Mono audio
        '-b:a 128k'               // Bitrate
      ])
      .format('mp3')
      .on('start', (cmd) => {
        console.log('FFmpeg command:', cmd);
      })
      .on('error', (err, stdout, stderr) => {
        console.error('FFmpeg error:', err.message);
        console.error('FFmpeg stderr:', stderr);
        reject(new Error(`FFmpeg failed: ${err.message}`));
      })
      .on('end', () => {
        console.log('Audio extraction completed');
        resolve(Buffer.concat(chunks));
      });

    // Pipe output to buffer
    const stream = command.pipe() as Writable;
    
    stream.on('data', (chunk: Buffer) => {
      chunks.push(chunk);
    });
  });

/**
 * Alternative: Extract audio from video buffer and return as WAV (for Whisper)
 * WAV is lossless and sometimes preferred for transcription
 * @param input - Video file as Buffer
 * @returns Audio file as Buffer (WAV format)
 */
export const toAudioWAV = (input: Buffer): Promise<Buffer> =>
  new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    
    const bufferStream = new Readable();
    bufferStream.push(input);
    bufferStream.push(null);

    const command = ffmpeg()
      .input(bufferStream)
      .inputFormat('mp4')
      .outputOptions([
        '-vn',           // No video
        '-ar 16000',     // 16kHz sample rate (Whisper's optimal rate)
        '-ac 1',         // Mono
        '-acodec pcm_s16le' // WAV codec
      ])
      .format('wav')
      .on('error', (err) => {
        console.error('FFmpeg error:', err.message);
        reject(new Error(`FFmpeg failed: ${err.message}`));
      })
      .on('end', () => {
        console.log('Audio extraction (WAV) completed');
        resolve(Buffer.concat(chunks));
      });

    const stream = command.pipe() as Writable;
    stream.on('data', (chunk: Buffer) => chunks.push(chunk));
  });

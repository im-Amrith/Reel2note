/**
 * Health Check API Endpoint
 * Used by WhatsApp bot to verify API server status
 */

import { NextResponse } from 'next/server';

export async function GET() {
  try {
    return NextResponse.json({
      status: 'ok',
      message: 'Reel2Notes API is running',
      timestamp: new Date().toISOString(),
      services: {
        rapidApi: !!process.env.RAPID_API_KEY,
        assemblyAi: !!process.env.ASSEMBLYAI_API_KEY,
        deepgram: !!process.env.DEEPGRAM_API_KEY,
        gemini: !!process.env.GEMINI_API_KEY,
        groq: !!process.env.GROQ_API_KEY,
      }
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: 'error',
        message: 'API health check failed',
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}

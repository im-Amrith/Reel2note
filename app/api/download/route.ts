/**
 * API Route: Download Instagram Reel
 * POST /api/download
 * Body: { url: string, method?: 'rapidapi' | 'ytdlp' }
 */

import { NextRequest, NextResponse } from 'next/server';
import { downloadInstagramReel } from '@/utils/downloader';
import { downloadViaRapidAPI } from '@/utils/rapidApiDownloader';

export async function POST(request: NextRequest) {
  try {
    const { url, method = 'rapidapi' } = await request.json();

    if (!url) {
      return NextResponse.json(
        { error: 'URL is required' },
        { status: 400 }
      );
    }

    // Validate Instagram URL
    if (!url.includes('instagram.com')) {
      return NextResponse.json(
        { error: 'Invalid Instagram reel URL' },
        { status: 400 }
      );
    }

    console.log(`Downloading reel from: ${url} using method: ${method}`);

    if (method === 'rapidapi') {
      const apiKey = process.env.RAPID_API_KEY;
      
      if (!apiKey) {
        return NextResponse.json(
          { error: 'RapidAPI key not configured' },
          { status: 500 }
        );
      }

      // Download using RapidAPI
      const result = await downloadViaRapidAPI(url, apiKey);

      return NextResponse.json({
        success: true,
        videoUrl: result.videoUrl,
        title: result.title,
        thumbnail: result.thumbnail,
        method: 'rapidapi'
      });
    } else {
      // Use yt-dlp method
      const { videoPath, title } = await downloadInstagramReel(url);

      return NextResponse.json({
        success: true,
        videoPath,
        title,
        method: 'ytdlp'
      });
    }
  } catch (error) {
    console.error('Download API error:', error);
    const message = error instanceof Error ? error.message : 'Failed to download reel';
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}


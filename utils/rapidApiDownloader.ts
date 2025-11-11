/**
 * Instagram Reel Downloader using RapidAPI
 * Alternative to yt-dlp for cloud-based downloading
 */

import axios from 'axios';

interface DownloadResult {
  videoUrl: string;
  videoBuffer?: Buffer;
  title: string;
  thumbnail?: string;
}

/**
 * Download Instagram reel/post using RapidAPI
 * Uses the mediaByShortcode endpoint which works for both reels and posts
 * @param url - Instagram reel or post URL (e.g., https://www.instagram.com/p/xxxxx/ or https://www.instagram.com/reel/xxxxx/)
 * @param apiKey - RapidAPI key
 * @returns Promise with video URL and metadata
 */
export async function downloadViaRapidAPI(
  url: string,
  apiKey: string
): Promise<DownloadResult> {
  try {
    console.log('Downloading via RapidAPI...');
    console.log('URL:', url);

    // Extract shortcode from URL (e.g., from /p/ABC123/ or /reel/ABC123/)
    const shortcodeMatch = url.match(/\/(p|reel)\/([A-Za-z0-9_-]+)/);
    const shortcode = shortcodeMatch ? shortcodeMatch[2] : null;

    if (!shortcode) {
      throw new Error('Could not extract shortcode from Instagram URL. Make sure the URL is in the format: https://www.instagram.com/p/XXXXX/ or https://www.instagram.com/reel/XXXXX/');
    }

    console.log('Shortcode:', shortcode);

    const response = await axios.post(
      'https://instagram120.p.rapidapi.com/api/instagram/mediaByShortcode',
      {
        shortcode
      },
      {
        headers: {
          'Content-Type': 'application/json',
          'x-rapidapi-host': 'instagram120.p.rapidapi.com',
          'x-rapidapi-key': apiKey
        }
      }
    );

    console.log('API Response received');

    // The API returns an array with the data
    let data = response.data;
    
    // If data is an array, get the first item
    if (Array.isArray(data)) {
      data = data[0];
    }
    
    // Extract video URL and metadata
    const videoUrl = data?.urls?.[0]?.url;
    const thumbnail = data?.pictureUrl;
    const title = data?.meta?.title || 'Instagram Reel';
    const username = data?.meta?.username;

    if (!videoUrl) {
      console.error('Full API response:', JSON.stringify(response.data, null, 2));
      throw new Error('No video URL found in RapidAPI response');
    }

    console.log(`Successfully got video URL from RapidAPI`);
    console.log(`Title: ${title}`);
    console.log(`Username: ${username}`);

    return {
      videoUrl,
      title: title ? title.trim() : 'Instagram Reel',
      thumbnail
    };
  } catch (error) {
    console.error('RapidAPI download error:', error);
    
    if (axios.isAxiosError(error)) {
      const responseData = error.response?.data;
      const status = error.response?.status;
      
      console.error('Response status:', status);
      console.error('Response data:', responseData);
      
      // Handle specific error cases
      if (status === 500 && responseData?.response_type === 'link not found') {
        throw new Error(
          'Instagram reel not found or unavailable. This could mean:\n' +
          '• The reel is private or deleted\n' +
          '• The link is incorrect\n' +
          '• Instagram is blocking the request\n\n' +
          'Try a different public Instagram reel.'
        );
      }
      
      if (status === 403) {
        throw new Error(
          'RapidAPI authentication failed. Please check:\n' +
          '• Your RAPID_API_KEY in .env.local\n' +
          '• Your API key is active\n' +
          '• You have remaining API credits'
        );
      }
      
      if (status === 429) {
        throw new Error(
          'Rate limit exceeded. You have reached the daily limit for RapidAPI.\n' +
          'Try again tomorrow or upgrade your RapidAPI plan.'
        );
      }
    }
    
    const message = error instanceof Error ? error.message : 'Failed to download via RapidAPI';
    throw new Error(message);
  }
}

/**
 * Download video buffer from URL
 * @param videoUrl - Direct video URL
 * @returns Promise with video buffer
 */
export async function downloadVideoBuffer(videoUrl: string): Promise<Buffer> {
  try {
    console.log('Downloading video buffer...');
    
    const response = await axios.get(videoUrl, {
      responseType: 'arraybuffer'
    });

    const buffer = Buffer.from(response.data);
    console.log(`Downloaded ${buffer.length} bytes`);

    return buffer;
  } catch (error) {
    console.error('Video buffer download error:', error);
    const message = error instanceof Error ? error.message : 'Failed to download video buffer';
    throw new Error(message);
  }
}

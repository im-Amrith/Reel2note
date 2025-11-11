import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';
import * as cheerio from 'cheerio';
import { summarize } from '@/lib/summarize';
import https from 'https';

interface BlogContent {
  title: string;
  author?: string;
  publishDate?: string;
  content: string;
  keyPoints: string[];
}

// Extract main article content from HTML
function extractArticleContent(html: string, url: string): BlogContent {
  const $ = cheerio.load(html);
  
  // Remove unwanted elements
  $('script, style, nav, header, footer, aside, .advertisement, .ad, .sidebar').remove();
  
  let title = '';
  let author = '';
  let publishDate = '';
  let content = '';
  let keyPoints: string[] = [];

  // Try to find title
  title = $('h1').first().text().trim() || 
          $('meta[property="og:title"]').attr('content') || 
          $('title').text().trim() ||
          'Untitled Article';

  // Try to find author
  author = $('meta[name="author"]').attr('content') || 
           $('[rel="author"]').text().trim() ||
           $('.author').text().trim() ||
           '';

  // Try to find publish date
  publishDate = $('meta[property="article:published_time"]').attr('content') ||
                $('time').attr('datetime') ||
                $('time').text().trim() ||
                '';

  // Format date if found
  if (publishDate) {
    try {
      const date = new Date(publishDate);
      publishDate = date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    } catch {
      // Keep original format if parsing fails
    }
  }

  // Try to find main article content
  // Common article containers
  const articleSelectors = [
    'article',
    '.article-content',
    '.post-content',
    '.entry-content',
    '.content',
    'main',
    '[role="main"]',
  ];

  let articleContent = '';
  for (const selector of articleSelectors) {
    const element = $(selector).first();
    if (element.length) {
      articleContent = element.text();
      if (articleContent.length > 500) { // Must have substantial content
        break;
      }
    }
  }

  // Fallback: get all paragraph text
  if (!articleContent || articleContent.length < 500) {
    articleContent = $('p').map((_, el) => $(el).text().trim()).get().join('\n\n');
  }

  // Clean up content
  content = articleContent
    .replace(/\s+/g, ' ')
    .replace(/\n\s*\n/g, '\n\n')
    .trim();

  // Extract key points from lists
  $('ul li, ol li').each((_, el) => {
    const point = $(el).text().trim();
    if (point.length > 20 && point.length < 300) {
      keyPoints.push(point);
    }
  });

  // Limit to top 5 key points
  keyPoints = keyPoints.slice(0, 5);

  return {
    title,
    author: author || undefined,
    publishDate: publishDate || undefined,
    content,
    keyPoints,
  };
}

export async function POST(request: NextRequest) {
  const startTime = Date.now();
  
  try {
    const { url } = await request.json();

    if (!url || typeof url !== 'string') {
      return NextResponse.json(
        { error: 'Invalid URL provided' },
        { status: 400 }
      );
    }

    // Validate URL format
    let parsedUrl: URL;
    try {
      parsedUrl = new URL(url);
      if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
        throw new Error('Invalid protocol');
      }
    } catch {
      return NextResponse.json(
        { error: 'Invalid URL format. Please provide a valid HTTP/HTTPS URL.' },
        { status: 400 }
      );
    }

    console.log('[Blog API] Processing URL:', url);

    // Step 1: Fetch blog post HTML
    console.log('[Blog API] Fetching article content...');
    const fetchStart = Date.now();
    
    let html: string;
    try {
      const response = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
        },
        timeout: 30000, // 30 second timeout
        maxRedirects: 5,
        httpsAgent: new https.Agent({
          rejectUnauthorized: false, // Bypass SSL certificate verification
        }),
      });
      html = response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 403) {
          return NextResponse.json(
            { error: 'Article is not accessible. It might be behind a paywall or require authentication.' },
            { status: 403 }
          );
        } else if (error.response?.status === 404) {
          return NextResponse.json(
            { error: 'Article not found. Please check the URL and try again.' },
            { status: 404 }
          );
        } else if (error.code === 'ECONNABORTED') {
          return NextResponse.json(
            { error: 'Request timed out. The website might be slow or unavailable.' },
            { status: 408 }
          );
        }
      }
      throw error;
    }

    console.log(`[Blog API] Fetched HTML in ${Date.now() - fetchStart}ms`);

    // Step 2: Extract article content
    console.log('[Blog API] Extracting content...');
    const extractStart = Date.now();
    const articleData = extractArticleContent(html, url);
    console.log(`[Blog API] Extracted content in ${Date.now() - extractStart}ms`);

    if (!articleData.content || articleData.content.length < 200) {
      return NextResponse.json(
        { error: 'Could not extract article content. The page might not be a blog post or article.' },
        { status: 422 }
      );
    }

    console.log(`[Blog API] Extracted ${articleData.content.length} characters`);
    console.log(`[Blog API] Title: ${articleData.title}`);

    // Step 3: Generate AI summary
    console.log('[Blog API] Generating AI summary...');
    const summaryStart = Date.now();
    const summary = await summarize(articleData.content);
    console.log(`[Blog API] Generated summary in ${Date.now() - summaryStart}ms`);

    const totalTime = Date.now() - startTime;
    console.log(`[Blog API] Total processing time: ${totalTime}ms (${(totalTime / 1000).toFixed(1)}s)`);

    return NextResponse.json({
      title: articleData.title,
      author: articleData.author,
      publishDate: articleData.publishDate,
      summary,
      content: articleData.content.substring(0, 1000) + '...', // Preview
      keyPoints: articleData.keyPoints,
    });

  } catch (error) {
    console.error('[Blog API] Error:', error);
    
    if (error instanceof Error) {
      return NextResponse.json(
        { error: `Processing failed: ${error.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: 'An unexpected error occurred while processing the article.' },
      { status: 500 }
    );
  }
}

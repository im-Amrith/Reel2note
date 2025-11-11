import { NextRequest, NextResponse } from 'next/server';
import { summarize } from '@/lib/summarize';

interface Flashcard {
  question: string;
  answer: string;
}

interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

// Generate flashcards and quiz questions from content
async function generateStudyMaterials(text: string): Promise<{ flashcards: Flashcard[], quizQuestions: QuizQuestion[], keyConcepts: string[] }> {
  // For now, we'll create basic study materials
  // In the future, we can enhance this with AI
  
  // Extract sentences as potential flashcard material
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 20 && s.trim().length < 200);
  
  // Create simple flashcards from key sentences
  const flashcards: Flashcard[] = sentences.slice(0, 8).map((sentence, index) => {
    const cleanSentence = sentence.trim();
    // Create a question by replacing a key term
    const words = cleanSentence.split(' ');
    const keyWordIndex = Math.floor(words.length / 2);
    const keyWord = words[keyWordIndex];
    
    return {
      question: `What is mentioned about: ${cleanSentence.substring(0, 50)}...?`,
      answer: cleanSentence
    };
  });

  // Create simple quiz questions
  const quizQuestions: QuizQuestion[] = [
    {
      question: 'What is the main topic of this document?',
      options: [
        'The document covers various related concepts',
        'A specific technical implementation',
        'General overview of the subject',
        'Detailed analysis of one aspect'
      ],
      correctAnswer: 0,
      explanation: 'Review the document to identify the central theme and key concepts.'
    }
  ];

  // Extract key concepts (simple version - just take first few paragraphs)
  const paragraphs = text.split('\n\n').filter(p => p.trim().length > 50);
  const keyConcepts = paragraphs.slice(0, 7).map(p => p.trim().substring(0, 150) + '...');

  return {
    flashcards,
    quizQuestions,
    keyConcepts
  };
}

export async function POST(request: NextRequest) {
  const startTime = Date.now();
  
  try {
    // Parse multipart form data
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // Validate file type
    if (file.type !== 'application/pdf') {
      return NextResponse.json(
        { error: 'Invalid file type. Please upload a PDF file.' },
        { status: 415 }
      );
    }

    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: 'File is too large. Please upload a PDF smaller than 10MB.' },
        { status: 413 }
      );
    }

    console.log('[PDF API] Processing file:', file.name, `(${(file.size / 1024 / 1024).toFixed(2)} MB)`);

    // Step 1: Extract text from PDF
    console.log('[PDF API] Extracting text from PDF...');
    const extractStart = Date.now();
    
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    let extractedText = '';
    let pageCount = 0;
    
    try {
      // Use pdf2json for Node.js PDF parsing
      const PDFParser = require('pdf2json');
      const pdfParser = new PDFParser();
      
      // Parse PDF
      const parsePromise = new Promise<any>((resolve, reject) => {
        pdfParser.on('pdfParser_dataReady', (pdfData: any) => resolve(pdfData));
        pdfParser.on('pdfParser_dataError', (error: any) => reject(error));
      });
      
      pdfParser.parseBuffer(buffer);
      const pdfData = await parsePromise;
      
      // Extract text from all pages
      pageCount = pdfData.Pages.length;
      for (const page of pdfData.Pages) {
        for (const text of page.Texts) {
          for (const textRun of text.R) {
            try {
              extractedText += decodeURIComponent(textRun.T) + ' ';
            } catch {
              // If decoding fails, use the raw text
              extractedText += textRun.T + ' ';
            }
          }
        }
        extractedText += '\n\n';
      }
    } catch (error) {
      console.error('[PDF API] PDF parsing error:', error);
      return NextResponse.json(
        { error: 'Failed to parse PDF. The file might be corrupted or password-protected.' },
        { status: 422 }
      );
    }

    console.log(`[PDF API] Extracted text in ${Date.now() - extractStart}ms`);
    console.log(`[PDF API] Pages: ${pageCount}, Characters: ${extractedText.length}`);

    if (!extractedText || extractedText.trim().length < 100) {
      return NextResponse.json(
        { error: 'Could not extract text from PDF. The file might be image-based or empty.' },
        { status: 422 }
      );
    }

    // Step 2: Generate AI summary
    console.log('[PDF API] Generating summary...');
    const summaryStart = Date.now();
    const summary = await summarize(extractedText);
    console.log(`[PDF API] Generated summary in ${Date.now() - summaryStart}ms`);

    // Step 3: Generate study materials
    console.log('[PDF API] Generating study materials...');
    const studyStart = Date.now();
    const studyMaterials = await generateStudyMaterials(extractedText);
    console.log(`[PDF API] Generated study materials in ${Date.now() - studyStart}ms`);

    const totalTime = Date.now() - startTime;
    console.log(`[PDF API] Total processing time: ${totalTime}ms (${(totalTime / 1000).toFixed(1)}s)`);

    return NextResponse.json({
      fileName: file.name,
      pageCount: pageCount,
      summary: {
        concept: summary.concept,
        keyTakeaway: summary.keyTakeaway,
        toolsAndResources: summary.toolsAndResources || [],
        actionableSteps: summary.actionableSteps || [],
        clarificationNotes: summary.clarificationNotes || [],
        commonMistakes: summary.commonMistakes || [],
        proTips: summary.proTips || [],
      },
      keyConcepts: studyMaterials.keyConcepts,
      flashcards: studyMaterials.flashcards,
      quizQuestions: studyMaterials.quizQuestions,
    });

  } catch (error) {
    console.error('[PDF API] Error:', error);
    
    if (error instanceof Error) {
      return NextResponse.json(
        { error: `Processing failed: ${error.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: 'An unexpected error occurred while processing the PDF.' },
      { status: 500 }
    );
  }
}

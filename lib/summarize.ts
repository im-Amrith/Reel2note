/**
 * AI Summarization Service with Multiple Providers
 * 1. Gemini (Primary) - Google's powerful AI
 * 2. Groq (Fallback) - Fast and reliable with latest models
 */

interface SummaryResult {
  title: string;
  concept: string;
  toolsAndResources: string[];
  actionableSteps: string[];
  clarificationNotes: string[];
  keyTakeaway: string;
  commonMistakes: string[];
  proTips: string[];
}

/**
 * Main summarization function with automatic fallback
 * @param text - Transcript text to summarize
 * @returns Structured summary
 */
export async function summarize(text: string): Promise<SummaryResult> {
  const groqKey = process.env.GROQ_API_KEY;
  const geminiKey = process.env.GEMINI_API_KEY;

  if (!groqKey && !geminiKey) {
    throw new Error(
      'No AI API keys found. Please set GEMINI_API_KEY or GROQ_API_KEY in your .env.local file.\n\n' +
      'Get your free API keys:\n' +
      '- Gemini: https://aistudio.google.com/app/apikey (Recommended)\n' +
      '- Groq: https://console.groq.com/keys (Backup - fastest)'
    );
  }

  // Try Gemini first (primary)
  if (geminiKey) {
    try {
      console.log('Attempting summarization with Gemini...');
      return await gemini(text);
    } catch (error) {
      console.warn('Gemini failed, trying Groq...', error);
    }
  }

  // Fallback to Groq
  if (groqKey) {
    try {
      console.log('Attempting summarization with Groq...');
      return await groq(text);
    } catch (groqError) {
      console.error('Groq failed:', groqError);
    }
  }

  throw new Error(
    'All AI summarization services failed. Please check your API keys:\n' +
    `- Gemini key ${geminiKey ? 'is set' : 'is missing'}\n` +
    `- Groq key ${groqKey ? 'is set' : 'is missing'}\n\n` +
    'Make sure your API keys are valid and have sufficient credits.'
  );
}

/**
 * Gemini AI summarization
 * @param text - Transcript text
 * @returns Structured summary
 */
async function gemini(text: string): Promise<SummaryResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY not configured');
  }

  const prompt = `
You are an expert educational content distiller. Your task is to process a **full transcript from a fast-paced Instagram Reel** and transform it into a highly detailed, beginner-friendly, and thoroughly actionable JSON study guide.

You must:
- Carefully analyze every part of the transcript, including any **implied actions or unstated background knowledge**.
- Never skip or summarize steps where more details can be provided.
- Where the source is vague or brief, **infer expanded explanations or supplementary instructions** that would help a confused beginner.
- If there are alternate methods, variants, or advanced tips, add them as "proTips" or special notes.
- After extracting the literal steps, **add clarification notes** that explain the reasoning or purpose behind each action.
- Provide a short "why this is important" explanation for the concept.
- If the video references external links, sources, or expertise, include **context** about what these resources are and why they matter.

Analyze this transcript:
${text}

Format your response as a valid JSON object with EXACTLY the following fields, ensuring each field is filled with the **maximum possible detail** from the transcript:

{
  "title": "A clear, concise title for the main skill or concept being taught.",
  "concept": "1–3 sentences: What is this technique/principle, and why should a beginner care?",
  "toolsAndResources": [
    "Each link, tool, website or resource named—plus a brief explanation (one sentence) of what it does or why it's used.",
    "If none mentioned, return an empty array."
  ],
  "actionableSteps": [
    "Detailed, literal, and inferential step-by-step instructions a total beginner could follow.",
    "Each step should be 1-3 sentences: Start with a verb, explain sub-steps or context in parentheses if relevant.",
    "Include implied steps that weren't explicitly stated but are necessary for completion."
  ],
  "clarificationNotes": [
    "For each actionable step above, provide a corresponding clarification note explaining the 'why' or underlying logic.",
    "Match the order of actionableSteps. Explain the reasoning, purpose, or what could go wrong if skipped."
  ],
  "keyTakeaway": "1–2 sentences: The single most important insight or first action to avoid confusion or overwhelm.",
  "commonMistakes": [
    "Each mistake or pitfall, both explicit and implied, with an extra sentence explaining 'how to avoid it'.",
    "Infer common beginner errors even if not explicitly mentioned.",
    "If none, return an empty array."
  ],
  "proTips": [
    "Advanced variations, shortcuts, or bonus context useful for ambitious students.",
    "Add a brief note (one sentence) of why the tip helps or when to use it.",
    "If none, return an empty array."
  ]
}

Return only fully valid JSON (no markdown, no extra text). All fields must be present. Fill each with as much detail as possible, using at least three times the information density of typical social media summaries. Be explicit, actionable, and beginner-friendly, but do not skip any implied or extended context.
`;

  console.log('Calling Gemini API...');

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-pro:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: prompt
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 8192, // Increased for detailed summaries
        }
      })
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Gemini API error: ${response.statusText} - ${errorText}`);
  }

  const data = await response.json();
  
  // Extract text from Gemini response
  const generatedText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  
  if (!generatedText) {
    console.error('Gemini response:', JSON.stringify(data, null, 2));
    throw new Error('No text in Gemini response');
  }

  console.log('Gemini response received, parsing...');

  // Parse JSON from response (handle markdown code blocks if present)
  let jsonText = generatedText.trim();
  
  // Remove markdown code blocks if present
  if (jsonText.startsWith('```json')) {
    jsonText = jsonText.replace(/^```json\n/, '').replace(/\n```$/, '');
  } else if (jsonText.startsWith('```')) {
    jsonText = jsonText.replace(/^```\n/, '').replace(/\n```$/, '');
  }

  try {
    const summary: SummaryResult = JSON.parse(jsonText);
    console.log('Gemini summarization completed!');
    return summary;
  } catch (parseError) {
    console.error('Failed to parse Gemini JSON:', jsonText);
    throw new Error('Failed to parse Gemini response as JSON');
  }
}

/**
 * Groq AI summarization (fallback)
 * @param text - Transcript text
 * @returns Structured summary
 */
async function groq(text: string): Promise<SummaryResult> {
  const apiKey = process.env.GROQ_API_KEY;
  
  if (!apiKey) {
    throw new Error('GROQ_API_KEY not configured');
  }

  console.log('Calling Groq API...');

  const prompt = `
You are an expert educational content distiller. Analyze this Instagram Reel transcript in detail and transform it into a comprehensive, actionable study guide.

Transcript:
${text}

Format your response as valid JSON with this exact structure:
{
  "title": "Clear, concise title for the main skill or concept.",
  "concept": "1-3 sentences: What is this technique/principle, and why should a beginner care?",
  "toolsAndResources": ["List any website, tool, or resource mentioned with a brief explanation of what it does."],
  "actionableSteps": ["Detailed step-by-step instructions starting with verbs. Include implied steps and sub-steps in parentheses."],
  "clarificationNotes": ["For each actionable step, explain the 'why' or underlying logic. Match the order of actionableSteps."],
  "keyTakeaway": "1-2 sentences: The single most important insight or first action.",
  "commonMistakes": ["Each mistake with an explanation of how to avoid it. Infer common beginner errors."],
  "proTips": ["Advanced variations, shortcuts, or bonus context with a note of why it helps."]
}

Return ONLY valid JSON.
`;

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile', // Latest Groq model (Nov 2024)
      messages: [
        {
          role: 'system',
          content: 'You are an expert educator. Always respond with valid JSON only.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 2048
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Groq API error: ${response.statusText} - ${errorText}`);
  }

  const data = await response.json();
  const generatedText = data?.choices?.[0]?.message?.content;

  if (!generatedText) {
    throw new Error('No content in Groq response');
  }

  console.log('Groq response received, parsing...');

  // Parse JSON
  let jsonText = generatedText.trim();
  if (jsonText.startsWith('```json')) {
    jsonText = jsonText.replace(/^```json\n/, '').replace(/\n```$/, '');
  } else if (jsonText.startsWith('```')) {
    jsonText = jsonText.replace(/^```\n/, '').replace(/\n```$/, '');
  }

  try {
    const summary: SummaryResult = JSON.parse(jsonText);
    console.log('Groq summarization completed!');
    return summary;
  } catch (parseError) {
    console.error('Failed to parse Groq JSON:', jsonText);
    throw new Error('Failed to parse Groq response as JSON');
  }
}

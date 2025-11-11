'use client';

import { useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';

interface SummaryResult {
  concept: string;
  keyTakeaway: string;
  toolsAndResources: string[];
  actionableSteps: string[];
  clarificationNotes: string[];
  commonMistakes: string[];
  proTips: string[];
}

interface Result {
  title: string;
  summary: SummaryResult;
  transcript: string;
}

export default function YouTubePage() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState<Result | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      setStep('Extracting video information...');
      await new Promise(resolve => setTimeout(resolve, 500));

      setStep('Downloading video...');
      await new Promise(resolve => setTimeout(resolve, 500));

      setStep('Extracting audio from video...');
      await new Promise(resolve => setTimeout(resolve, 500));

      setStep('Transcribing audio (this may take 1-2 minutes)...');
      await new Promise(resolve => setTimeout(resolve, 1500));

      setStep('Generating AI summary...');
      const response = await axios.post('/api/youtube/summarize', { url });

      setStep('Complete!');
      setTimeout(() => setStep(''), 500);

      setResult(response.data);
    } catch (err) {
      let errorMessage = 'Failed to process video. Please try again.';
      
      if (axios.isAxiosError(err)) {
        const apiError = err.response?.data?.error;
        if (apiError) {
          errorMessage = apiError;
        } else if (err.response?.status === 500) {
          errorMessage = 'Server error. The video might be private, age-restricted, or unavailable.';
        } else if (err.response?.status === 403) {
          errorMessage = 'Video is not accessible. It might be private or region-locked.';
        } else if (err.response?.status === 429) {
          errorMessage = 'Rate limit exceeded. Please wait a few minutes and try again.';
        }
      }
      
      setError(errorMessage);
      setStep('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative z-20 container mx-auto px-6 py-16 max-w-6xl">
      {/* Hero Section */}
      {!result && !loading && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="text-center mb-16 space-y-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="inline-block px-4 py-2 rounded-full bg-red-500/10 border border-red-500/30 mb-4"
            >
              <span className="text-sm font-medium text-red-400">▶️ YouTube Videos</span>
            </motion.div>
            
            <h2 className="text-5xl md:text-6xl font-bold mb-6">
              Transform{' '}
              <span className="text-red-400">
                YouTube Videos
              </span>
              {' '}into Study Notes
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed">
              Convert educational videos into structured, actionable study guides using AI. Perfect for lectures, tutorials, and courses.
            </p>
            
            {/* Quick Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="flex justify-center gap-8 pt-8"
            >
              <div className="text-center">
                <div className="text-3xl font-bold text-red-400">Fast</div>
                <div className="text-sm text-gray-500 mt-1">Transcription</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-pink-400">AI</div>
                <div className="text-sm text-gray-500 mt-1">Summarization</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-orange-400">Free</div>
                <div className="text-sm text-gray-500 mt-1">Forever</div>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Input Form */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: result || loading ? 0 : 0.6, duration: 0.5 }}
          className="max-w-4xl mx-auto mb-16"
        >
          <form onSubmit={handleSubmit} className="relative group">
            {/* Glow Effect */}
            <div className="absolute -inset-0.5 bg-linear-to-r from-red-600 to-pink-600 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-300" />
            
            <div className="relative flex items-center gap-4 mb-8 p-2 bg-gray-900/40 backdrop-blur-xl border border-white/10 rounded-2xl">
              <div className="flex-1 flex items-center gap-3 px-4">
                <span className="text-2xl">🎥</span>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="flex-1 py-5 bg-transparent focus:outline-none placeholder:text-gray-500 text-lg"
                  disabled={loading}
                />
              </div>
              <motion.button
                type="submit"
                disabled={loading || !url.trim()}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="px-8 py-4 bg-linear-to-r from-red-600 to-pink-600 text-white font-semibold rounded-xl hover:from-red-500 hover:to-pink-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-red-500/30 hover:shadow-red-500/50 border border-white/20"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Processing
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    Summarize
                    <motion.span
                      animate={{ x: [0, 4, 0] }}
                      transition={{ repeat: Infinity, duration: 1.5 }}
                    >
                      ✨
                    </motion.span>
                  </span>
                )}
              </motion.button>
            </div>

            {/* Example URLs */}
            {!loading && !result && (
              <div className="text-center space-y-3">
                <p className="text-sm text-gray-500">Try an example:</p>
                <div className="flex flex-wrap justify-center gap-3">
                  <motion.button
                    type="button"
                    onClick={() => setUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ')}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-4 py-2 text-sm bg-gray-800/40 hover:bg-gray-800/60 backdrop-blur-sm rounded-lg border border-white/10 transition-all"
                  >
                    🎓 Educational Video
                  </motion.button>
                  <motion.button
                    type="button"
                    onClick={() => setUrl('https://www.youtube.com/watch?v=jNQXAC9IVRw')}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-4 py-2 text-sm bg-gray-800/40 hover:bg-gray-800/60 backdrop-blur-sm rounded-lg border border-white/10 transition-all"
                  >
                    💻 Tech Tutorial
                  </motion.button>
                </div>
              </div>
            )}
          </form>

          {/* Loading State */}
          {loading && step && (
            <div className="text-center space-y-4 py-12">
              <div className="inline-flex items-center gap-3 px-6 py-4 bg-gray-900/50 rounded-xl border border-gray-700/50 backdrop-blur-sm">
                <svg className="animate-spin h-6 w-6 text-red-500" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span className="text-lg font-medium text-gray-300">{step}</span>
              </div>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="mt-6 p-6 bg-red-500/10 border border-red-500/30 rounded-xl backdrop-blur-sm">
              <div className="flex items-start gap-3">
                <span className="text-2xl">⚠️</span>
                <div>
                  <h3 className="font-semibold text-red-400 mb-2">Error Processing Video</h3>
                  <p className="text-gray-300 whitespace-pre-line">{error}</p>
                </div>
              </div>
            </div>
          )}
        </motion.div>

        {/* Results */}
        {result && (
          <div className="max-w-5xl mx-auto space-y-8 animate-fade-in">
            {/* Title Section */}
            <div className="text-center space-y-4 pb-8 border-b border-gray-800/50">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-2">
                {result.title}
              </h2>
              <button
                onClick={() => {
                  setResult(null);
                  setUrl('');
                }}
                className="px-6 py-2.5 bg-gray-800/50 hover:bg-gray-800 rounded-lg border border-gray-700/50 transition-all text-sm font-medium"
              >
                ← Summarize Another Video
              </button>
            </div>

            {/* Summary Sections */}
            <div className="space-y-8">
              {/* Concept */}
              {result.summary.concept && (
                <div className="bg-gray-900/50 rounded-2xl p-8 border border-gray-800/50 backdrop-blur-sm">
                  <h3 className="text-2xl font-bold mb-4 flex items-center gap-3">
                    <span className="text-3xl">💡</span>
                    <span>Main Concept</span>
                  </h3>
                  <p className="text-gray-300 leading-relaxed text-lg">{result.summary.concept}</p>
                </div>
              )}

              {/* Key Takeaway */}
              {result.summary.keyTakeaway && (
                <div className="bg-gray-900/50 rounded-2xl p-8 border border-gray-800/50 backdrop-blur-sm">
                  <h3 className="text-2xl font-bold mb-4 flex items-center gap-3">
                    <span className="text-3xl">🔑</span>
                    <span>Key Takeaway</span>
                  </h3>
                  <p className="text-gray-300 leading-relaxed text-lg">{result.summary.keyTakeaway}</p>
                </div>
              )}

              {/* Tools & Resources */}
              {result.summary.toolsAndResources && result.summary.toolsAndResources.length > 0 && (
                <div className="bg-gray-900/50 rounded-2xl p-8 border border-gray-800/50 backdrop-blur-sm">
                  <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                    <span className="text-3xl">🛠️</span>
                    <span>Tools & Resources</span>
                  </h3>
                  <ul className="space-y-3">
                    {result.summary.toolsAndResources.map((tool, index) => (
                      <li key={index} className="flex items-start gap-3 text-gray-300">
                        <span className="text-red-500 font-bold mt-1">•</span>
                        <span className="leading-relaxed">
                          {typeof tool === 'string' ? tool : ((tool as any).name || (tool as any).tool || JSON.stringify(tool))}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Actionable Steps */}
              {result.summary.actionableSteps && result.summary.actionableSteps.length > 0 && (
                <div className="bg-gray-900/50 rounded-2xl p-8 border border-gray-800/50 backdrop-blur-sm">
                  <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                    <span className="text-3xl">✅</span>
                    <span>Actionable Steps</span>
                  </h3>
                  <ol className="space-y-4">
                    {result.summary.actionableSteps.map((step, index) => (
                      <li key={index} className="flex items-start gap-4">
                        <span className="shrink-0 w-8 h-8 rounded-full bg-red-600/20 text-red-400 flex items-center justify-center font-bold">
                          {index + 1}
                        </span>
                        <div className="text-gray-300 leading-relaxed pt-0.5">
                          {typeof step === 'string' ? (
                            <span>{step}</span>
                          ) : (
                            <>
                              <div className="font-semibold text-white mb-1">{(step as any).step || (step as any).action}</div>
                              {(step as any).details && <div className="text-sm text-gray-400 mt-1">{(step as any).details}</div>}
                            </>
                          )}
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {/* Clarification Notes */}
              {result.summary.clarificationNotes && result.summary.clarificationNotes.length > 0 && (
                <div className="bg-purple-900/10 rounded-2xl p-8 border border-purple-500/30 backdrop-blur-sm">
                  <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                    <span className="text-3xl">💡</span>
                    <span>Why Each Step Matters</span>
                  </h3>
                  <ol className="space-y-4">
                    {result.summary.clarificationNotes.map((note, index) => (
                      <li key={index} className="flex items-start gap-4">
                        <span className="shrink-0 w-8 h-8 rounded-full bg-purple-600/20 text-purple-400 flex items-center justify-center font-bold">
                          {index + 1}
                        </span>
                        <span className="text-gray-300 leading-relaxed pt-0.5">
                          {typeof note === 'string' ? note : ((note as any).note || (note as any).clarification || JSON.stringify(note))}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {/* Common Mistakes */}
              {result.summary.commonMistakes && result.summary.commonMistakes.length > 0 && (
                <div className="bg-gray-900/50 rounded-2xl p-8 border border-gray-800/50 backdrop-blur-sm">
                  <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                    <span className="text-3xl">⚠️</span>
                    <span>Common Mistakes to Avoid</span>
                  </h3>
                  <ul className="space-y-3">
                    {result.summary.commonMistakes.map((mistake, index) => (
                      <li key={index} className="flex items-start gap-3 text-gray-300">
                        <span className="text-red-500 font-bold mt-1">•</span>
                        <span className="leading-relaxed">
                          {typeof mistake === 'string' ? mistake : ((mistake as any).mistake || (mistake as any).error || JSON.stringify(mistake))}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Pro Tips */}
              {result.summary.proTips && result.summary.proTips.length > 0 && (
                <div className="bg-gray-900/50 rounded-2xl p-8 border border-gray-800/50 backdrop-blur-sm">
                  <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                    <span className="text-3xl">🔥</span>
                    <span>Pro Tips</span>
                  </h3>
                  <ul className="space-y-3">
                    {result.summary.proTips.map((tip, index) => (
                      <li key={index} className="flex items-start gap-3 text-gray-300">
                        <span className="text-orange-500 font-bold mt-1">•</span>
                        <span className="leading-relaxed">
                          {typeof tip === 'string' ? tip : ((tip as any).tip || (tip as any).advice || JSON.stringify(tip))}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}
    </div>
  );
}

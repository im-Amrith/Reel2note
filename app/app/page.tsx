 'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';

interface Summary {
  title: string;
  concept: string;
  toolsAndResources: string[];
  actionableSteps: string[];
  clarificationNotes: string[];
  keyTakeaway: string;
  commonMistakes: string[];
  proTips: string[];
}

interface HistoryItem {
  url: string;
  title: string;
  summary: Summary;
  transcript: string;
  timestamp: number;
}

export default function Home() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{
    title: string;
    summary: Summary;
    transcript: string;
  } | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [darkMode, setDarkMode] = useState(false);
  const [copied, setCopied] = useState(false);
  const [step, setStep] = useState('');

  // Load history from localStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem('reel2notes_history');
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }

    // Check system preference for dark mode
    const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    setDarkMode(isDark);
  }, []);

  // Apply dark mode to document
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);
    setStep('');

    try {
      setStep('Validating URL...');
      await new Promise(resolve => setTimeout(resolve, 500));

      setStep('Downloading Instagram reel...');
      await new Promise(resolve => setTimeout(resolve, 500));

      setStep('Extracting audio from video...');
      await new Promise(resolve => setTimeout(resolve, 500));

      setStep('Transcribing audio...');
      await new Promise(resolve => setTimeout(resolve, 1500));

      setStep('Generating AI summary...');
      const response = await axios.post('/api/summarize', { url });

      setStep('Complete!');
      setTimeout(() => setStep(''), 500);

      const newResult = response.data;
      setResult(newResult);

      // Save to history
      const historyItem: HistoryItem = {
        url,
        title: newResult.title,
        summary: newResult.summary,
        transcript: newResult.transcript,
        timestamp: Date.now()
      };

      const updatedHistory = [historyItem, ...history.slice(0, 9)]; // Keep last 10
      setHistory(updatedHistory);
      localStorage.setItem('reel2notes_history', JSON.stringify(updatedHistory));
    } catch (err) {
      let errorMessage = 'Failed to process reel. Please try again.';
      
      if (axios.isAxiosError(err)) {
        const apiError = err.response?.data?.error;
        if (apiError) {
          errorMessage = apiError;
        } else if (err.response?.status === 500) {
          errorMessage = 'Server error. The reel might be private, deleted, or unavailable. Please try a different public reel.';
        } else if (err.response?.status === 403) {
          errorMessage = 'API authentication failed. Please check your API keys in .env.local';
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

  const copyToClipboard = async () => {
    if (!result) return;

    const toolsText = result.summary.toolsAndResources?.length > 0 
      ? result.summary.toolsAndResources.map((tool: string) => `• ${tool}`).join('\n')
      : 'None mentioned';
    const stepsText = result.summary.actionableSteps.map((step: string, i: number) => `${i + 1}. ${step}`).join('\n');
    const mistakesText = result.summary.commonMistakes?.length > 0
      ? result.summary.commonMistakes.map((mistake: string) => `• ${mistake}`).join('\n')
      : 'None mentioned';
    const tipsText = result.summary.proTips?.length > 0
      ? result.summary.proTips.map((tip: string) => `• ${tip}`).join('\n')
      : 'None mentioned';

    const textToCopy = `${result.summary.title}\n\n📚 Concept: ${result.summary.concept}\n\n� Key Takeaway:\n${result.summary.keyTakeaway}\n\n🛠️ Tools & Resources:\n${toolsText}\n\n✅ Actionable Steps:\n${stepsText}\n\n⚠️ Common Mistakes:\n${mistakesText}\n\n🔥 Pro Tips:\n${tipsText}`;

    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const loadFromHistory = (item: HistoryItem) => {
    setResult({
      title: item.title,
      summary: item.summary,
      transcript: item.transcript
    });
    setUrl(item.url);
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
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
              className="inline-block px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/30 mb-4"
            >
              <span className="text-sm font-medium text-blue-400">🎬 Instagram Reels</span>
            </motion.div>
            
            <h2 className="text-5xl md:text-6xl font-bold mb-6">
              <span className="text-blue-400">
                Transform Reels into Study Notes
              </span>
            </h2>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed">
              Extract insights from Instagram Reels instantly with AI-powered summarization. Perfect for educational content, tutorials, and quick learning.
            </p>
            
            {/* Quick Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="flex justify-center gap-8 pt-8"
            >
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-400">2min</div>
                <div className="text-sm text-gray-500 mt-1">Processing Time</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-400">AI</div>
                <div className="text-sm text-gray-500 mt-1">Powered</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-pink-400">100%</div>
                <div className="text-sm text-gray-500 mt-1">Free</div>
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
            <div className="absolute -inset-0.5 bg-linear-to-r from-blue-600 to-purple-600 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-300" />
            
            <div className="relative flex items-center gap-3 p-2 bg-gray-900/40 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl">
              <div className="flex-1 flex items-center gap-3 px-4">
                <span className="text-2xl">🔗</span>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://www.instagram.com/reel/..."
                  required
                  disabled={loading}
                  className="flex-1 py-4 bg-transparent text-white placeholder-gray-500 focus:outline-none disabled:opacity-50 text-lg"
                />
              </div>
              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="px-8 py-4 bg-linear-to-r from-blue-600 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-500 hover:to-purple-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 flex items-center gap-2 group border border-white/20"
              >
                {loading ? (
                  <>
                    <div className="animate-spin">⏳</div>
                    Processing...
                  </>
                ) : (
                  <>
                    <span>Summarize</span>
                    <motion.span
                      animate={{ x: [0, 4, 0] }}
                      transition={{ repeat: Infinity, duration: 1.5 }}
                    >
                      ✨
                    </motion.span>
                  </>
                )}
              </motion.button>
            </div>
          </form>

          {/* Loading Steps */}
          {loading && step && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 p-5 bg-blue-500/10 backdrop-blur-xl rounded-xl border border-blue-500/30"
            >
              <div className="flex items-center gap-3">
                <div className="animate-spin text-2xl">⏳</div>
                <p className="text-blue-300 font-medium text-lg">{step}</p>
              </div>
            </motion.div>
          )}

          {/* Error Message */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 p-5 bg-red-500/10 backdrop-blur-xl rounded-xl border border-red-500/30"
            >
              <div className="flex items-start gap-3">
                <div className="text-red-400 text-2xl">⚠️</div>
                <div className="flex-1">
                  <p className="text-red-300 font-semibold text-lg">Error</p>
                  <p className="text-red-400/80 text-sm mt-1">{error}</p>
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>

        {/* Results */}
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-5xl mx-auto bg-gray-900/40 backdrop-blur-xl rounded-3xl shadow-2xl p-8 md:p-12 border border-white/10 relative group"
          >
            {/* Glow Effect */}
            <div className="absolute -inset-0.5 bg-linear-to-r from-blue-600 via-purple-600 to-pink-600 rounded-3xl blur opacity-10 group-hover:opacity-20 transition duration-500" />
            <div className="flex items-start justify-between mb-8 pb-6 border-b border-gray-800">
              <div className="flex-1">
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-2">
                  {result.summary.title || result.title}
                </h2>
              </div>
              <button
                onClick={copyToClipboard}
                className="px-5 py-2.5 bg-gray-800/50 hover:bg-gray-800 rounded-xl transition-all flex items-center gap-2 border border-gray-700/50 text-gray-300 hover:text-white group"
              >
                {copied ? (
                  <>
                    <span className="text-green-400">✓</span> Copied!
                  </>
                ) : (
                  <>
                    <span className="group-hover:scale-110 transition-transform">📋</span> Copy
                  </>
                )}
              </button>
            </div>

            <div className="space-y-8">
              {result.summary.concept && (
                <div>
                  <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">
                    � Main Concept
                  </h3>
                  <p className="text-gray-700 dark:text-gray-300">
                    {result.summary.concept}
                  </p>
                </div>
              )}

              {result.summary.keyTakeaway && (
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border-l-4 border-blue-500">
                  <h3 className="text-lg font-semibold mb-2 text-blue-900 dark:text-blue-300">
                    🔑 Key Takeaway
                  </h3>
                  <p className="text-blue-800 dark:text-blue-200 font-medium">
                    {result.summary.keyTakeaway}
                  </p>
                </div>
              )}

              {result.summary.toolsAndResources && result.summary.toolsAndResources.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">
                    🛠️ Tools & Resources
                  </h3>
                  <ul className="list-disc list-inside space-y-2 text-gray-700 dark:text-gray-300">
                    {result.summary.toolsAndResources.map((tool: string | any, index: number) => (
                      <li key={index} className="pl-2">
                        {typeof tool === 'string' ? tool : (tool.name || tool.tool || JSON.stringify(tool))}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {result.summary.actionableSteps && result.summary.actionableSteps.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">
                    ✅ Actionable Steps
                  </h3>
                  <ol className="list-decimal list-inside space-y-2 text-gray-700 dark:text-gray-300">
                    {result.summary.actionableSteps.map((step: string | any, index: number) => (
                      <li key={index} className="pl-2">
                        {typeof step === 'string' ? (
                          step
                        ) : (
                          <>
                            <span className="font-semibold">{step.step || step.action}</span>
                            {step.details && <span className="text-sm opacity-80 ml-2">- {step.details}</span>}
                          </>
                        )}
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {result.summary.clarificationNotes && result.summary.clarificationNotes.length > 0 && (
                <div className="bg-purple-50 dark:bg-purple-900/10 p-4 rounded-lg border border-purple-200 dark:border-purple-800">
                  <h3 className="text-lg font-semibold mb-2 text-purple-900 dark:text-purple-300">
                    💡 Why Each Step Matters
                  </h3>
                  <ol className="list-decimal list-inside space-y-2 text-purple-800 dark:text-purple-200">
                    {result.summary.clarificationNotes.map((note: string | any, index: number) => (
                      <li key={index} className="pl-2">
                        {typeof note === 'string' ? note : (note.note || note.clarification || JSON.stringify(note))}
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {result.summary.commonMistakes && result.summary.commonMistakes.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">
                    ⚠️ Common Mistakes to Avoid
                  </h3>
                  <ul className="list-disc list-inside space-y-2 text-gray-700 dark:text-gray-300">
                    {result.summary.commonMistakes.map((mistake: string | any, index: number) => (
                      <li key={index} className="pl-2">
                        {typeof mistake === 'string' ? mistake : (mistake.mistake || mistake.error || JSON.stringify(mistake))}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {result.summary.proTips && result.summary.proTips.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">
                    🔥 Pro Tips
                  </h3>
                  <ul className="list-disc list-inside space-y-2 text-gray-700 dark:text-gray-300">
                    {result.summary.proTips.map((tip: string | any, index: number) => (
                      <li key={index} className="pl-2">
                        {typeof tip === 'string' ? tip : (tip.tip || tip.advice || JSON.stringify(tip))}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Transcript Section */}
              <details className="mt-6 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
                <summary className="cursor-pointer text-sm font-semibold text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white">
                  📄 View Full Transcript
                </summary>
                <div className="mt-3 p-3 bg-white dark:bg-gray-800 rounded border border-gray-200 dark:border-gray-600">
                  <p className="text-sm text-gray-600 dark:text-gray-400 whitespace-pre-line">
                    {result.transcript}
                  </p>
                </div>
              </details>
            </div>
          </motion.div>
        )}

        {/* History */}
        {history.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 border border-gray-100 dark:border-gray-700">
            <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
              📚 History
            </h2>
            <div className="space-y-3">
              {history.map((item, index) => (
                <div
                  key={index}
                  onClick={() => loadFromHistory(item)}
                  className="p-4 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 dark:text-white">
                        {item.summary.title || item.title}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 truncate">
                        {item.url}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                        {formatDate(item.timestamp)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        <footer className="mt-12 text-center text-gray-600 dark:text-gray-400">
          <p>Powered by Whisper & Ollama • 100% Free & Local</p>
        </footer>
        {/* Floating quick tips button */}
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="fixed right-6 bottom-6 z-50 bg-linear-to-r from-indigo-600 to-purple-600 text-white px-4 py-3 rounded-full shadow-2xl hover:scale-105 transform-gpu"
          onClick={() => alert('Tip: Paste a video URL and press "Summarize" to get notes fast!')}
        >
          💡 Quick Tip
        </motion.button>
    </div>
  );
}

'use client';

import { useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';

interface SummaryResult {
  concept: string;
  keyTakeaway: string;
  toolsAndResources: string[];
  actionableSteps: string[];
  clarificationNotes: string[];
  commonMistakes: string[];
  proTips: string[];
}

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

interface Result {
  fileName: string;
  pageCount: number;
  summary: SummaryResult;
  keyConcepts: string[];
  flashcards: Flashcard[];
  quizQuestions: QuizQuestion[];
}

export default function PDFPage() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState<Result | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile && droppedFile.type === 'application/pdf') {
      setFile(droppedFile);
      setError('');
    } else {
      setError('Please drop a valid PDF file');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.type === 'application/pdf') {
        setFile(selectedFile);
        setError('');
      } else {
        setError('Please select a valid PDF file');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      setStep('Uploading PDF...');
      await new Promise(resolve => setTimeout(resolve, 500));

      setStep('Extracting text...');
      await new Promise(resolve => setTimeout(resolve, 500));

      setStep('Analyzing content...');
      await new Promise(resolve => setTimeout(resolve, 500));

      setStep('Generating study notes...');
      await new Promise(resolve => setTimeout(resolve, 500));

      setStep('Creating flashcards...');
      await new Promise(resolve => setTimeout(resolve, 500));

      setStep('Building quiz questions...');
      
      const formData = new FormData();
      formData.append('file', file);

      const response = await axios.post('/api/pdf/summarize', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setStep('Complete!');
      setTimeout(() => setStep(''), 500);

      setResult(response.data);
    } catch (err) {
      let errorMessage = 'Failed to process PDF. Please try again.';
      
      if (axios.isAxiosError(err)) {
        const apiError = err.response?.data?.error;
        if (apiError) {
          errorMessage = apiError;
        } else if (err.response?.status === 413) {
          errorMessage = 'File is too large. Please upload a PDF smaller than 10MB.';
        } else if (err.response?.status === 415) {
          errorMessage = 'Invalid file type. Please upload a valid PDF file.';
        }
      }
      
      setError(errorMessage);
      setStep('');
    } finally {
      setLoading(false);
    }
  };

  const downloadMarkdown = () => {
    if (!result) return;

    let markdown = `# ${result.fileName}\n\n`;
    markdown += `**Pages:** ${result.pageCount}\n\n---\n\n`;
    
    markdown += `## 📝 Summary\n\n`;
    markdown += `**Main Concept:** ${result.summary.concept}\n\n`;
    markdown += `**Key Takeaway:** ${result.summary.keyTakeaway}\n\n`;

    if (result.keyConcepts.length > 0) {
      markdown += `## 🎯 Key Concepts\n\n`;
      result.keyConcepts.forEach((concept, i) => {
        markdown += `${i + 1}. ${concept}\n`;
      });
      markdown += `\n`;
    }

    if (result.summary.actionableSteps.length > 0) {
      markdown += `## ✅ Actionable Steps\n\n`;
      result.summary.actionableSteps.forEach((step, i) => {
        markdown += `${i + 1}. ${step}\n`;
      });
      markdown += `\n`;
    }

    if (result.flashcards.length > 0) {
      markdown += `## 🃏 Flashcards\n\n`;
      result.flashcards.forEach((card, i) => {
        markdown += `### Card ${i + 1}\n`;
        markdown += `**Q:** ${card.question}\n\n`;
        markdown += `**A:** ${card.answer}\n\n`;
      });
    }

    if (result.quizQuestions.length > 0) {
      markdown += `## ❓ Quiz Questions\n\n`;
      result.quizQuestions.forEach((q, i) => {
        markdown += `### Question ${i + 1}\n`;
        markdown += `${q.question}\n\n`;
        q.options.forEach((opt, j) => {
          const letter = String.fromCharCode(65 + j);
          const isCorrect = j === q.correctAnswer ? ' ✓' : '';
          markdown += `${letter}. ${opt}${isCorrect}\n`;
        });
        markdown += `\n**Explanation:** ${q.explanation}\n\n`;
      });
    }

    const blob = new Blob([markdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${result.fileName.replace('.pdf', '')}_study_guide.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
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
              className="inline-block px-4 py-2 rounded-full bg-orange-500/10 border border-orange-500/30 mb-4"
            >
              <span className="text-sm font-medium text-orange-400">📄 PDF Documents</span>
            </motion.div>
            
            <h2 className="text-5xl md:text-6xl font-bold mb-6">
              Transform{' '}
              <span className="text-orange-400">
                PDF Documents
              </span>
              {' '}into Study Guides
            </h2>
            <p className="text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed">
              Upload any PDF document and get comprehensive study notes, flashcards, and quiz questions. Perfect for textbooks and research papers.
            </p>
            
            {/* Quick Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="flex justify-center gap-8 pt-8"
            >
              <div className="text-center">
                <div className="text-3xl font-bold text-orange-400">Smart</div>
                <div className="text-sm text-gray-500 mt-1">Flashcards</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-amber-400">Quiz</div>
                <div className="text-sm text-gray-500 mt-1">Generation</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-yellow-400">10MB</div>
                <div className="text-sm text-gray-500 mt-1">Max Size</div>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* File Upload */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: result || loading ? 0 : 0.6, duration: 0.5 }}
          className="max-w-4xl mx-auto mb-16"
        >
          <form onSubmit={handleSubmit} className="relative group">
            {/* Glow Effect */}
            {!dragActive && (
              <div className="absolute -inset-1 bg-linear-to-r from-orange-600 to-amber-600 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-300 pointer-events-none" />
            )}
            
            <div
              className={`relative border-2 border-dashed rounded-2xl p-12 transition-all backdrop-blur-xl ${
                dragActive
                  ? 'border-orange-500 bg-orange-500/20 shadow-2xl shadow-orange-500/30'
                  : 'border-white/10 bg-gray-900/40 hover:border-white/20'
              } ${loading ? 'opacity-50 pointer-events-none' : ''}`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <input
                type="file"
                accept=".pdf"
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                disabled={loading}
              />
              
              <div className="text-center space-y-4">
                <motion.div
                  animate={dragActive ? { scale: 1.2, rotate: 10 } : { scale: 1, rotate: 0 }}
                  className="text-6xl mb-4"
                >
                  📄
                </motion.div>
                {file ? (
                  <>
                    <p className="text-xl font-semibold text-orange-400">{file.name}</p>
                    <p className="text-gray-400">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  </>
                ) : (
                  <>
                    <p className="text-xl font-semibold">Drop your PDF here or click to browse</p>
                    <p className="text-gray-400">Supports PDF files up to 10MB</p>
                  </>
                )}
              </div>
            </div>

            {file && !loading && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 flex justify-center gap-4"
              >
                <motion.button
                  type="button"
                  onClick={() => {
                    setFile(null);
                    setError('');
                  }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="relative z-10 px-6 py-3 bg-gray-800/40 hover:bg-gray-800/60 backdrop-blur-sm rounded-xl border border-white/10 transition-all font-medium"
                >
                  Clear File
                </motion.button>
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="relative z-10 px-8 py-3 bg-gradient-to-r from-orange-600 to-amber-600 text-white font-semibold rounded-xl hover:from-orange-500 hover:to-amber-500 transition-all shadow-lg shadow-orange-500/30 hover:shadow-orange-500/50 border border-white/20"
                >
                  📚 Generate Study Guide
                </motion.button>
              </motion.div>
            )}
          </form>

          {/* Loading State */}
          {loading && step && (
            <div className="text-center space-y-4 py-12 mt-8">
              <div className="inline-flex items-center gap-3 px-6 py-4 bg-gray-900/50 rounded-xl border border-gray-700/50 backdrop-blur-sm">
                <svg className="animate-spin h-6 w-6 text-orange-500" viewBox="0 0 24 24">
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
                  <h3 className="font-semibold text-red-400 mb-2">Error Processing PDF</h3>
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
                {result.fileName}
              </h2>
              <p className="text-gray-400">{result.pageCount} pages</p>
              <div className="flex justify-center gap-4">
                <button
                  onClick={() => {
                    setResult(null);
                    setFile(null);
                  }}
                  className="px-6 py-2.5 bg-gray-800/50 hover:bg-gray-800 rounded-lg border border-gray-700/50 transition-all text-sm font-medium"
                >
                  ← Process Another PDF
                </button>
                <button
                  onClick={downloadMarkdown}
                  className="px-6 py-2.5 bg-orange-600 hover:bg-orange-500 rounded-lg transition-all text-sm font-medium flex items-center gap-2"
                >
                  <span>⬇️</span>
                  <span>Download Study Guide (Markdown)</span>
                </button>
              </div>
            </div>

            {/* Key Concepts */}
            {result.keyConcepts && result.keyConcepts.length > 0 && (
              <div className="bg-orange-900/10 rounded-2xl p-8 border border-orange-500/30 backdrop-blur-sm">
                <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                  <span className="text-3xl">🎯</span>
                  <span>Key Concepts</span>
                </h3>
                <ul className="space-y-3">
                  {result.keyConcepts.map((concept, index) => (
                    <li key={index} className="flex items-start gap-3 text-gray-300">
                      <span className="text-orange-500 font-bold mt-1">{index + 1}.</span>
                      <span className="leading-relaxed">
                        {typeof concept === 'string' ? concept : ((concept as any).concept || (concept as any).name || JSON.stringify(concept))}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Concept and Key Takeaway */}
            <div className="space-y-8">
              {result.summary.concept && (
                <div className="bg-gray-900/50 rounded-2xl p-8 border border-gray-800/50 backdrop-blur-sm">
                  <h3 className="text-2xl font-bold mb-4 flex items-center gap-3">
                    <span className="text-3xl">💡</span>
                    <span>Main Concept</span>
                  </h3>
                  <p className="text-gray-300 leading-relaxed text-lg">{result.summary.concept}</p>
                </div>
              )}

              {result.summary.keyTakeaway && (
                <div className="bg-gray-900/50 rounded-2xl p-8 border border-gray-800/50 backdrop-blur-sm">
                  <h3 className="text-2xl font-bold mb-4 flex items-center gap-3">
                    <span className="text-3xl">🔑</span>
                    <span>Key Takeaway</span>
                  </h3>
                  <p className="text-gray-300 leading-relaxed text-lg">{result.summary.keyTakeaway}</p>
                </div>
              )}
            </div>

            {/* Flashcards */}
            {result.flashcards && result.flashcards.length > 0 && (
              <div className="bg-gray-900/50 rounded-2xl p-8 border border-gray-800/50 backdrop-blur-sm">
                <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                  <span className="text-3xl">🃏</span>
                  <span>Flashcards</span>
                </h3>
                <div className="grid gap-4">
                  {result.flashcards.map((card, index) => (
                    <div key={index} className="p-6 bg-gray-800/50 rounded-xl border border-gray-700/50">
                      <div className="mb-4">
                        <span className="text-sm text-gray-500 font-medium">Question {index + 1}</span>
                        <p className="text-lg font-semibold text-orange-400 mt-1">{card.question}</p>
                      </div>
                      <div>
                        <span className="text-sm text-gray-500 font-medium">Answer</span>
                        <p className="text-gray-300 mt-1">{card.answer}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Quiz Questions */}
            {result.quizQuestions && result.quizQuestions.length > 0 && (
              <div className="bg-gray-900/50 rounded-2xl p-8 border border-gray-800/50 backdrop-blur-sm">
                <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                  <span className="text-3xl">❓</span>
                  <span>Quiz Questions</span>
                </h3>
                <div className="space-y-8">
                  {result.quizQuestions.map((quiz, index) => (
                    <div key={index} className="p-6 bg-gray-800/50 rounded-xl border border-gray-700/50">
                      <p className="text-lg font-semibold mb-4 text-orange-400">
                        {index + 1}. {quiz.question}
                      </p>
                      <div className="space-y-2 mb-4">
                        {quiz.options.map((option, optIndex) => (
                          <div
                            key={optIndex}
                            className={`p-3 rounded-lg ${
                              optIndex === quiz.correctAnswer
                                ? 'bg-green-500/20 border border-green-500/50'
                                : 'bg-gray-700/30 border border-gray-700/50'
                            }`}
                          >
                            <span className="font-medium">{String.fromCharCode(65 + optIndex)}.</span> {option}
                            {optIndex === quiz.correctAnswer && (
                              <span className="ml-2 text-green-400">✓ Correct</span>
                            )}
                          </div>
                        ))}
                      </div>
                      <div className="text-sm text-gray-400 bg-gray-900/50 p-3 rounded-lg">
                        <strong>Explanation:</strong> {quiz.explanation}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
    </div>
  );
}

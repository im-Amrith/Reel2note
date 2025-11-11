'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { useState } from 'react';
import AnimatedBackground from '@/components/AnimatedBackground';

const features = [
  {
    icon: '🎬',
    title: 'Instagram Reels',
    description: 'Convert viral reels into structured study notes',
    gradient: 'from-blue-500 to-purple-500',
    href: '/app',
  },
  {
    icon: '▶️',
    title: 'YouTube Videos',
    description: 'Transform educational videos into actionable insights',
    gradient: 'from-red-500 to-pink-500',
    href: '/app/youtube',
  },
  {
    icon: '📝',
    title: 'Blog Posts',
    description: 'Extract key points from any article URL',
    gradient: 'from-green-500 to-emerald-500',
    href: '/app/blog',
  },
  {
    icon: '📄',
    title: 'PDF Documents',
    description: 'Generate study guides with flashcards & quizzes',
    gradient: 'from-orange-500 to-amber-500',
    href: '/app/pdf',
  },
];

export default function LandingPage() {
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);

  return (
    <div className="relative min-h-screen overflow-hidden">
      <AnimatedBackground />

      {/* Header */}
      <header className="relative z-10 border-b border-white/10 bg-gray-900/30 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            <span className="text-3xl">📚</span>
            <span className="text-2xl font-bold text-blue-400">
              Reel2Notes
            </span>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-4"
          >
            <Link
              href="/app"
              className="px-4 py-2 text-gray-300 hover:text-white transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/app"
              className="px-6 py-2 bg-linear-to-r from-indigo-600 to-purple-600 text-white rounded-full hover:scale-105 transition-transform font-medium"
            >
              Get Started
            </Link>
          </motion.div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 container mx-auto px-6 py-20">
        <div className="max-w-5xl mx-auto text-center space-y-8">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 backdrop-blur-sm"
          >
            <span className="text-xl">✨</span>
            <span className="text-sm text-indigo-300 font-medium">AI-Powered Learning Platform</span>
          </motion.div>

          {/* Main Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-6xl md:text-7xl font-bold leading-tight"
          >
            <span className="text-white">Transform </span>
            <span className="text-cyan-400 font-extrabold">
              Content
            </span>
            <br />
            <span className="text-white">Into </span>
            <span className="text-purple-400 font-extrabold">
              Study Notes
            </span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed"
          >
            Convert videos, blogs, and PDFs into comprehensive study materials with
            AI-powered summaries, key takeaways, and actionable insights.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex items-center justify-center gap-4 flex-wrap"
          >
            <Link
              href="/app"
              className="group relative px-8 py-4 bg-linear-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold text-lg overflow-hidden hover:scale-105 transition-transform shadow-2xl shadow-indigo-500/50"
            >
              <span className="relative z-10 flex items-center gap-2">
                Get Started Free
                <motion.span
                  animate={{ x: [0, 5, 0] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                >
                  ✨
                </motion.span>
              </span>
              <div className="absolute inset-0 bg-linear-to-r from-purple-600 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity" />
            </Link>

            <button className="px-8 py-4 border border-white/20 text-white rounded-xl font-semibold text-lg hover:bg-white/5 transition-colors backdrop-blur-sm">
              View Demo
            </button>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="flex items-center justify-center gap-8 pt-8 text-sm text-gray-400"
          >
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span>Ultra-fast processing (2-5s)</span>
            </div>
            <div className="flex items-center gap-2">
              <span>✓</span>
              <span>100% Free</span>
            </div>
            <div className="flex items-center gap-2">
              <span>🔒</span>
              <span>Privacy First</span>
            </div>
          </motion.div>
        </div>

        {/* Feature Cards */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-24 max-w-7xl mx-auto"
        >
          {features.map((feature, index) => (
            <Link
              key={index}
              href={feature.href}
              onMouseEnter={() => setHoveredCard(index)}
              onMouseLeave={() => setHoveredCard(null)}
              className="group relative"
            >
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 + index * 0.1 }}
                className="relative p-6 rounded-2xl bg-gray-900/40 border border-white/10 backdrop-blur-sm hover:bg-gray-900/60 transition-all duration-300"
              >
                {/* Glowing Border Effect */}
                {hoveredCard === index && (
                  <motion.div
                    layoutId="hoverBorder"
                    className={`absolute inset-0 rounded-2xl bg-linear-to-r ${feature.gradient} opacity-20 blur-xl`}
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}

                <div className="relative z-10 space-y-4">
                  <div className={`text-5xl group-hover:scale-110 transition-transform`}>
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-bold text-white">
                    {feature.title}
                  </h3>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    {feature.description}
                  </p>
                  <div className="inline-flex items-center gap-2 text-sm font-medium text-blue-400 group-hover:text-blue-300 transition-colors">
                    Try now
                    <motion.span
                      animate={{ x: hoveredCard === index ? 5 : 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      →
                    </motion.span>
                  </div>
                </div>

                {/* Illuminated Edge */}
                <div className={`absolute inset-0 rounded-2xl bg-linear-to-r ${feature.gradient} opacity-0 group-hover:opacity-10 transition-opacity pointer-events-none`} />
              </motion.div>
            </Link>
          ))}
        </motion.div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2 }}
          className="text-center mt-24 space-y-6"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-white">
            Ready to Transform Your Learning?
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Join thousands of students using AI to study smarter, not harder.
          </p>
          <Link
            href="/app"
            className="inline-block px-10 py-5 bg-linear-to-r from-cyan-600 to-blue-600 text-white rounded-full font-bold text-lg hover:scale-105 transition-transform shadow-2xl shadow-cyan-500/50"
          >
            Start Learning Now — It's Free! 🚀
          </Link>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/10 bg-gray-900/30 backdrop-blur-sm mt-20">
        <div className="container mx-auto px-6 py-8 text-center text-gray-400 text-sm">
          <p>Powered by Gemini, Groq, Whisper & Next.js • © 2025 Reel2Notes</p>
        </div>
      </footer>
    </div>
  );
}

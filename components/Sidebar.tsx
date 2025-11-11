'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const links = [
  { href: '/app', label: 'Reels', emoji: '🎬', gradient: 'from-blue-500 to-purple-500' },
  { href: '/app/youtube', label: 'YouTube', emoji: '▶️', gradient: 'from-red-500 to-pink-500' },
  { href: '/app/blog', label: 'Blog Posts', emoji: '📝', gradient: 'from-green-500 to-emerald-500' },
  { href: '/app/pdf', label: 'PDF Notes', emoji: '📄', gradient: 'from-orange-500 to-amber-500' },
];

export default function Sidebar() {
  const pathname = usePathname() || '/';
  const [collapsed, setCollapsed] = useState(false);
  const [hoveredLink, setHoveredLink] = useState<string | null>(null);

  return (
    <motion.aside
      animate={{ width: collapsed ? 80 : 256 }}
      transition={{ 
        type: "spring",
        stiffness: 300,
        damping: 30,
        mass: 0.8
      }}
      className="fixed left-0 top-0 h-full z-50 bg-gray-900/80 backdrop-blur-xl border-r border-white/10 shadow-2xl"
    >
      {/* Glowing Edge Effect */}
      <div className="absolute inset-y-0 right-0 w-px bg-linear-to-b from-transparent via-blue-500/50 to-transparent" />
      
      <div className="h-full flex flex-col p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <AnimatePresence mode="wait">
            {!collapsed && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="flex items-center gap-3"
              >
                <div className="text-3xl">📚</div>
                <div className="text-xl font-bold bg-linear-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                  Reel2Notes
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          
          <motion.button
            onClick={() => setCollapsed(!collapsed)}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors border border-white/10"
          >
            <motion.span
              animate={{ rotate: collapsed ? 180 : 0 }}
              transition={{ 
                type: "spring",
                stiffness: 200,
                damping: 20
              }}
              className="block text-lg"
            >
              {collapsed ? '→' : '←'}
            </motion.span>
          </motion.button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-2">
          {links.map((link) => {
            const isActive = pathname === link.href || pathname?.startsWith(link.href + '/');
            const isHovered = hoveredLink === link.href;
            
            return (
              <Link
                key={link.href}
                href={link.href}
                onMouseEnter={() => setHoveredLink(link.href)}
                onMouseLeave={() => setHoveredLink(null)}
                className="relative block group"
              >
                {/* Glow Effect on Hover/Active */}
                {(isActive || isHovered) && (
                  <motion.div
                    layoutId={isActive ? "activeGlow" : "hoverGlow"}
                    className={`absolute inset-0 rounded-xl bg-linear-to-r ${link.gradient} opacity-20 blur-xl`}
                    transition={{ 
                      type: "spring",
                      stiffness: 400,
                      damping: 25,
                      mass: 0.5
                    }}
                  />
                )}
                
                <motion.div
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{
                    type: "spring",
                    stiffness: 400,
                    damping: 17
                  }}
                  className={`
                    relative flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
                    ${isActive 
                      ? `bg-linear-to-r ${link.gradient} text-white shadow-lg` 
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                    }
                    backdrop-blur-sm border border-white/10
                  `}
                >
                  <motion.span
                    animate={{ 
                      scale: isActive || isHovered ? 1.2 : 1,
                    }}
                    transition={{ 
                      type: "spring",
                      stiffness: 300,
                      damping: 15
                    }}
                    className="text-2xl"
                  >
                    {link.emoji}
                  </motion.span>
                  
                  <AnimatePresence mode="wait">
                    {!collapsed && (
                      <motion.span
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: "auto" }}
                        exit={{ opacity: 0, width: 0 }}
                        transition={{ 
                          type: "spring",
                          stiffness: 300,
                          damping: 25
                        }}
                        className="font-medium whitespace-nowrap overflow-hidden"
                      >
                        {link.label}
                      </motion.span>
                    )}
                  </AnimatePresence>

                  {/* Active Indicator */}
                  {isActive && (
                    <motion.div
                      layoutId="activeIndicator"
                      className="absolute right-2 w-2 h-2 rounded-full bg-white shadow-lg shadow-white/50"
                      transition={{ 
                        type: "spring",
                        stiffness: 500,
                        damping: 30
                      }}
                    />
                  )}
                </motion.div>
              </Link>
            );
          })}
        </nav>

        {/* Create Note Button */}
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="mb-4"
        >
          <button className={`
            w-full px-4 py-3 rounded-xl font-semibold transition-all
            bg-linear-to-r from-green-600 to-emerald-600 text-white
            hover:from-green-500 hover:to-emerald-500
            shadow-lg shadow-green-500/30 hover:shadow-green-500/50
            border border-white/20
            ${collapsed ? 'text-2xl' : 'text-base'}
          `}>
            {collapsed ? '➕' : '✨ Create Note'}
          </button>
        </motion.div>

        {/* Footer */}
        <AnimatePresence mode="wait">
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-xs text-gray-500 text-center space-y-1 pt-4 border-t border-white/10"
            >
              <div className="flex items-center justify-center gap-2">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                <span>All systems operational</span>
              </div>
              <div>v2.0 • UI Enhanced</div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.aside>
  );
}

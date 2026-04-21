/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import CricketGame from './components/CricketGame';
import MusicPlayer from './components/MusicPlayer';
import { motion } from 'motion/react';
import { Github, Twitter, ExternalLink, Terminal } from 'lucide-react';

export default function App() {
  return (
    <div className="bg-[#050505] text-white min-h-screen overflow-hidden flex flex-col font-sans relative select-none uppercase antialiased">
      {/* Background Decorative Element */}
      <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none select-none z-0">
        <div className="text-[120px] font-black leading-none">2077</div>
      </div>

      {/* Header Section */}
      <header className="p-8 pb-6 flex justify-between items-end border-b border-[var(--neon-green)]/20 relative z-10 shrink-0">
        <div>
          <h1 className="text-bold-display text-[var(--neon-green)] shadow-neon-green">
            BATTING.WAV
          </h1>
          <p className="text-[10px] tracking-[0.3em] font-mono text-[var(--neon-blue)] mt-2 opacity-80">
            High Fidelity Cricket Simulation & Live Feed
          </p>
        </div>
        <div className="text-right">
          <div className="text-xs font-mono text-[var(--neon-blue)] opacity-60 mb-1">MATCH STATUS // LIVE</div>
          <div className="text-4xl font-bold font-mono tracking-tighter text-white">
            184 <span className="text-[var(--neon-green)]">/ 3</span>
          </div>
          <div className="text-[10px] font-mono text-[var(--neon-green)] opacity-80">OVER: 18.2 // CRR: 10.03</div>
        </div>
      </header>

      {/* Main Content Layout */}
      <main className="flex-1 grid grid-cols-12 gap-0 overflow-hidden min-h-0">
        {/* Sidebar Left: Playlist/Queue */}
        <aside className="col-span-3 border-r border-white/5 bg-[#09090b] p-6 flex flex-col overflow-y-auto shrink-0">
          <div className="text-[11px] font-bold text-[var(--neon-purple)] tracking-widest uppercase mb-6">Next in Queue</div>
          <div className="space-y-6">
            {[
              { id: '01', title: 'Suburban Glitch', artist: 'Cyber-Raga Collective', label: 'DATA STREAM' },
              { id: '02', title: 'Boundary Logic', artist: 'Neural Night', label: 'PITCH PERFECT' },
              { id: '03', title: 'Spin Doctor', artist: 'The Algorithm', label: 'GOOGLY', active: false }
            ].map((track, i) => (
              <div key={i} className={`group cursor-pointer ${track.active === false ? 'opacity-30' : ''}`}>
                <div className="text-[10px] text-white/40 mb-1 font-mono">{track.id}. {track.label}</div>
                <div className="text-sm font-semibold group-hover:text-[var(--neon-green)] transition-colors tracking-tight leading-tight">{track.title}</div>
                <div className="text-[10px] text-white/50 lowercase">{track.artist}</div>
              </div>
            ))}
          </div>

          <div className="mt-auto pt-8">
            <div className="w-full aspect-square lg:aspect-auto h-32 border border-dashed border-white/10 rounded-lg flex items-center justify-center bg-black/20">
              <div className="text-center">
                <div className="text-[10px] font-mono text-white/30 uppercase tracking-[0.1em]">Spectral Visualizer</div>
                <div className="flex items-end gap-1 h-12 mt-3">
                  {[4, 8, 12, 6, 10, 4, 9, 5].map((h, i) => (
                    <motion.div 
                      key={i} 
                      className="w-1.5 bg-[var(--neon-green)]" 
                      animate={{ height: [h * 2, h * 4, h * 1.5, h * 3] }}
                      transition={{ duration: 0.5 + Math.random(), repeat: Infinity, ease: "easeInOut" }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* Central Game Area */}
        <section className="col-span-9 bg-black relative flex flex-col min-h-0">
          <div className="flex-1 overflow-hidden relative">
            <CricketGame />
          </div>
        </section>
      </main>

      {/* Bottom Music Player Bar */}
      <MusicPlayer />
    </div>
  );
}


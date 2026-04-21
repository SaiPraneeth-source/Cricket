import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, Music } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const TRACKS = [
  {
    id: 1,
    title: "Neon Nights",
    artist: "CyberCore",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    cover: "https://picsum.photos/seed/neon/200/200"
  },
  {
    id: 2,
    title: "Synth Runner",
    artist: "RetroWave",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    cover: "https://picsum.photos/seed/synth/200/200"
  },
  {
    id: 3,
    title: "Electric Pulse",
    artist: "Digital Ghost",
    url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    cover: "https://picsum.photos/seed/electric/200/200"
  }
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.log("Playback error:", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const nextTrack = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setProgress(0);
  };

  const prevTrack = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setProgress(0);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const p = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setProgress(p || 0);
    }
  };

  const handleEnded = () => {
    nextTrack();
  };

  return (
    <footer className="h-24 bg-[#09090b] border-t border-white/5 flex items-center px-8 z-10 w-full fixed bottom-0 left-0">
      <div className="flex items-center gap-4 w-1/4">
        <div className="w-14 h-14 bg-gradient-to-tr from-[var(--neon-green)] to-[var(--neon-blue)] rounded-md shadow-lg shadow-black flex-shrink-0">
          <img src={currentTrack.cover} alt={currentTrack.title} className="w-full h-full object-cover rounded-md opacity-80" referrerPolicy="no-referrer" />
        </div>
        <div className="overflow-hidden">
          <div className="text-sm font-bold tracking-tight truncate text-white">{currentTrack.title}</div>
          <div className="text-[11px] text-white/50 font-mono truncate">{currentTrack.artist} // OST</div>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center px-12">
        <div className="flex items-center gap-8 mb-2">
          <button onClick={prevTrack} className="opacity-40 hover:opacity-100 text-white transition-opacity">
            <SkipBack size={20} />
          </button>
          <button 
            onClick={togglePlay} 
            className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
          >
            {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-0.5" />}
          </button>
          <button onClick={nextTrack} className="opacity-40 hover:opacity-100 text-white transition-opacity">
            <SkipForward size={20} />
          </button>
        </div>
        <div className="w-full flex items-center gap-3 max-w-md">
          <span className="text-[10px] font-mono opacity-40">
            {audioRef.current ? Math.floor(audioRef.current.currentTime / 60) + ":" + Math.floor(audioRef.current.currentTime % 60).toString().padStart(2, '0') : "0:00"}
          </span>
          <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-[var(--neon-green)] shadow-[0_0_8px_var(--neon-green)]" 
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ bounce: 0 }}
            />
          </div>
          <span className="text-[10px] font-mono opacity-40">
            {audioRef.current && audioRef.current.duration ? Math.floor(audioRef.current.duration / 60) + ":" + Math.floor(audioRef.current.duration % 60).toString().padStart(2, '0') : "4:20"}
          </span>
        </div>
      </div>

      <div className="w-1/4 flex justify-end items-center gap-6">
        <div className="flex flex-col items-end">
          <div className="text-[9px] font-mono text-[var(--neon-blue)] uppercase">Current BPM</div>
          <div className="text-xl font-black text-white">128</div>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 flex items-center justify-center border border-white/10 rounded-lg hover:bg-white/5 cursor-pointer text-white">
            <Volume2 size={16} />
          </div>
          <div className="w-10 h-10 flex items-center justify-center border border-white/10 rounded-lg hover:bg-white/5 cursor-pointer text-[10px] font-mono opacity-50 text-white uppercase">
            EQ
          </div>
        </div>
      </div>

      <audio 
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
      />
    </footer>
  );
}

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Trophy, Zap, AlertCircle, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type GameState = 'START' | 'PLAYING' | 'RESULT' | 'GAMEOVER';

export default function CricketGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<GameState>('START');
  const [score, setScore] = useState(0);
  const [wickets, setWickets] = useState(0);
  const [lastResult, setLastResult] = useState<string | null>(null);
  const [combo, setCombo] = useState(0);

  // Game Constants
  const CANVAS_WIDTH = 800;
  const CANVAS_HEIGHT = 400;
  const STRIKE_ZONE_X = 150;
  const BALL_SPEED_BASE = 5;

  // Mutable Game State (Refs to avoid re-renders)
  const gameLoopRef = useRef<number>(0);
  const ballRef = useRef({ x: 800, y: 250, radius: 10, active: false, speed: 0 });
  const batRef = useRef({ active: false, t: 0, length: 60 });

  const resetBall = useCallback(() => {
    ballRef.current = {
      x: CANVAS_WIDTH + 50,
      y: 200 + Math.random() * 100,
      radius: 10 + Math.random() * 5,
      active: true,
      speed: BALL_SPEED_BASE + Math.random() * 8 + (score / 10) // Speed up as score increases
    };
  }, [score]);

  const swingBat = () => {
    if (gameState !== 'PLAYING') return;
    if (batRef.current.active) return; // Prevent double swing

    batRef.current.active = true;
    batRef.current.t = 0;

    // Check collision logic
    const ball = ballRef.current;
    if (ball.active) {
      const distance = Math.abs(ball.x - STRIKE_ZONE_X);
      
      if (distance < 20) {
        // Perfect Timing
        handleHit(6, 'MEGA SIX!');
      } else if (distance < 45) {
        // Good Timing
        handleHit(4, 'FOUR!');
      } else if (distance < 70) {
        // Okay Timing
        handleHit(Math.random() > 0.5 ? 2 : 1, 'SINGLE/DOUBLE');
      } else {
        // Miss
        // We'll let the ball pass to trigger an out or dot ball
      }
    }
  };

  const handleHit = (runs: number, label: string) => {
    setScore(s => s + runs);
    setLastResult(label);
    setCombo(c => c + 1);
    ballRef.current.active = false;
    
    // Visual feedback handled by state
    setTimeout(() => setLastResult(null), 1000);
    
    // Queue next ball
    setTimeout(resetBall, 1500);
  };

  const draw = useCallback((ctx: CanvasRenderingContext2D) => {
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw Pitch/Grid
    ctx.strokeStyle = 'rgba(57, 255, 20, 0.1)';
    ctx.lineWidth = 1;
    for (let i = 0; i < CANVAS_WIDTH; i += 50) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, CANVAS_HEIGHT);
      ctx.stroke();
    }
    for (let i = 0; i < CANVAS_HEIGHT; i += 50) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(CANVAS_WIDTH, i);
      ctx.stroke();
    }

    // Draw Stumps
    ctx.strokeStyle = 'var(--neon-blue)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(STRIKE_ZONE_X - 10, 200);
    ctx.lineTo(STRIKE_ZONE_X - 10, 300);
    ctx.moveTo(STRIKE_ZONE_X, 200);
    ctx.lineTo(STRIKE_ZONE_X, 300);
    ctx.moveTo(STRIKE_ZONE_X + 10, 200);
    ctx.lineTo(STRIKE_ZONE_X + 10, 300);
    ctx.stroke();

    // Draw Bat
    if (batRef.current.active) {
      batRef.current.t += 0.2;
      if (batRef.current.t > Math.PI) {
        batRef.current.active = false;
        batRef.current.t = 0;
      }
    }

    ctx.save();
    ctx.translate(STRIKE_ZONE_X, 250);
    const rotation = batRef.current.active ? -Math.sin(batRef.current.t) * Math.PI : 0;
    ctx.rotate(rotation);
    ctx.fillStyle = 'rgba(188, 19, 254, 0.8)';
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#BC13FE';
    ctx.fillRect(-5, -60, 10, 80);
    ctx.restore();

    // Draw Strike Zone Indicator
    ctx.strokeStyle = 'rgba(57, 255, 20, 0.3)';
    ctx.setLineDash([5, 5]);
    ctx.strokeRect(STRIKE_ZONE_X - 50, 180, 100, 140);
    ctx.setLineDash([]);

    // Update and Draw Ball
    const ball = ballRef.current;
    if (ball.active) {
      ball.x -= ball.speed;
      
      // Draw ball
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
      ctx.fillStyle = 'var(--neon-green)';
      ctx.shadowBlur = 20;
      ctx.shadowColor = 'var(--neon-green)';
      ctx.fill();

      // Check if missed and passed stumps
      if (ball.x < STRIKE_ZONE_X - 20) {
        ball.active = false;
        setWickets(w => w + 1);
        setCombo(0);
        setLastResult('CLEAN BOWLED!');
        setTimeout(() => setLastResult(null), 1000);
        // Queue next ball only once
        if (gameState === 'PLAYING') {
          setTimeout(resetBall, 1500);
        }
      }
    }
  }, [gameState, resetBall]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const loop = () => {
      draw(ctx);
      gameLoopRef.current = requestAnimationFrame(loop);
    };

    gameLoopRef.current = requestAnimationFrame(loop);

    return () => cancelAnimationFrame(gameLoopRef.current);
  }, [draw]);

  useEffect(() => {
    if (wickets >= 5) {
      setGameState('GAMEOVER');
    }
  }, [wickets]);

  const startGame = () => {
    setScore(0);
    setWickets(0);
    setCombo(0);
    setGameState('PLAYING');
    resetBall();
  };

  return (
    <div className="relative w-full h-full bg-black flex flex-col items-center justify-center crt-effect">
      <div className="scanline"></div>
      
      {/* Background Radial Gradient from Theme */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_#111_0%,_#000_100%)] z-0"></div>

      <canvas 
        ref={canvasRef} 
        width={CANVAS_WIDTH} 
        height={CANVAS_HEIGHT} 
        className="relative z-10 w-full h-full cursor-crosshair"
        onClick={swingBat}
      />

      {/* HUD: Batter Info (Bottom Left) */}
      <div className="absolute bottom-12 left-12 z-20 pointer-events-none text-left">
        <div className="space-y-1">
          <div className="text-[10px] font-mono text-white/40 uppercase tracking-widest">Batter on Strike</div>
          <div className="text-2xl font-bold tracking-tight text-white mb-2">NEON_KOHLI.exe</div>
          <div className="flex gap-2">
            <span className="px-2 py-0.5 bg-[var(--neon-green)]/10 border border-[var(--neon-green)]/30 text-[var(--neon-green)] text-[10px] font-mono">
              {score}* (AUTO)
            </span>
            <span className="px-2 py-0.5 bg-white/5 border border-white/10 text-white/40 text-[10px] font-mono">
              COMBO: {combo}
            </span>
          </div>
        </div>
      </div>

      {/* HUD: Controls (Bottom Right) */}
      <div className="absolute bottom-12 right-12 z-20 flex gap-4 pointer-events-none">
        <button className="w-24 h-24 rounded-full border-4 border-[var(--neon-purple)] bg-black text-[var(--neon-purple)] font-black hover:bg-[var(--neon-purple)] hover:text-black transition-all flex flex-col items-center justify-center group shadow-[0_0_20px_rgba(255,0,234,0.3)] pointer-events-auto">
          <span className="text-[10px] leading-none mb-1">POWER</span>
          <span className="text-xl">HIT</span>
        </button>
        <button className="w-16 h-16 rounded-full border-2 border-[var(--neon-blue)] text-[var(--neon-blue)] font-bold hover:bg-[var(--neon-blue)] hover:text-black transition-all flex items-center justify-center text-[10px] pointer-events-auto">
          DEFEND
        </button>
      </div>

      {/* Scoreboard Overlay (Top Right) */}
      <div className="absolute top-12 right-12 z-20 text-right pointer-events-none font-mono">
        <div className="text-[10px] text-[var(--neon-blue)] opacity-60 mb-1 tracking-widest uppercase">Live Telemetry</div>
        <div className="text-5xl font-black italic tracking-tighter text-white">
          {score} <span className="text-[var(--neon-green)]">/ {wickets}</span>
        </div>
        <div className="text-[10px] text-[var(--neon-green)] opacity-80 uppercase mt-1 tracking-widest"> wickets remaining: {5 - wickets}</div>
      </div>

      <AnimatePresence>
        {lastResult && (
          <motion.div 
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.5, opacity: 0 }}
            className="absolute z-30 pointer-events-none"
          >
            <div className="w-64 h-64 rounded-full border border-[var(--neon-green)]/10 animate-pulse flex items-center justify-center bg-black/40 backdrop-blur-sm">
              <div className="w-56 h-56 rounded-full border border-[var(--neon-green)]/20 flex flex-col items-center justify-center">
                 <div className="text-[var(--neon-green)] text-8xl font-black drop-shadow-[0_0_30px_rgba(0,255,102,0.4)] tracking-tighter italic">
                    {lastResult.includes('6') ? '6' : lastResult.includes('4') ? '4' : lastResult.includes('BOWLED') ? 'W' : '!'}
                 </div>
                 <div className="text-[10px] tracking-[0.4em] font-mono text-[var(--neon-blue)] uppercase mt-2">{lastResult}</div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {(gameState === 'START' || gameState === 'GAMEOVER') && (
        <div className="absolute inset-0 bg-black/95 backdrop-blur-md z-40 flex flex-col items-center justify-center p-8 text-center bg-[radial-gradient(circle_at_center,_#111_0%,_#000_100%)]">
          <motion.div 
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="mb-12"
          >
            <h1 className="text-[120px] font-black italic text-[var(--neon-green)] tracking-[-0.08em] leading-none shadow-neon-green mb-4">
              BATTING<span className="text-[var(--neon-blue)]">.WAV</span>
            </h1>
            <p className="text-[var(--neon-blue)] font-mono uppercase tracking-[0.6em] text-xs opacity-50">High Dynamic Cricket Simulation</p>
          </motion.div>

          {gameState === 'GAMEOVER' && (
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="mb-12"
            >
              <div className="text-white/20 text-xs uppercase tracking-[0.3em] font-mono mb-2">Final Protocol Output</div>
              <div className="text-white text-7xl font-black italic tracking-tighter">{score} <span className="text-white/30 truncate">RUNS</span></div>
            </motion.div>
          )}

          <button 
            onClick={startGame}
            className="group relative px-12 py-6 bg-white text-black font-black uppercase tracking-[0.2em] text-xl hover:bg-[var(--neon-green)] transition-all shadow-[0_0_30px_rgba(255,255,255,0.2)]"
          >
            {gameState === 'START' ? 'Initialize' : 'Retry Protocol'}
          </button>
        </div>
      )}
    </div>
  );
}

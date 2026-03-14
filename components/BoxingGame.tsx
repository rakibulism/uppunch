'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import Webcam from 'react-webcam';
import { Hands, Results, HAND_CONNECTIONS } from '@mediapipe/hands';
import { drawConnectors, drawLandmarks } from '@mediapipe/drawing_utils';
import { Camera } from '@mediapipe/camera_utils';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Zap, Target, Hand } from 'lucide-react';

const PUNCH_THRESHOLD = 0.15; // Movement threshold for punch detection
const COOL_DOWN = 300; // ms between punches

export default function BoxingGame() {
  const webcamRef = useRef<Webcam>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [lastPunchTime, setLastPunchTime] = useState(0);
  const [punchPower, setPunchPower] = useState(0);
  const [isHitting, setIsHitting] = useState(false);
  const [hitOffset, setHitOffset] = useState({ x: 0, rotate: 0 });
  const [handsDetected, setHandsDetected] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);

  // Track hand positions for velocity calculation
  const prevHandsPos = useRef<{ [key: string]: { x: number; y: number; z: number } }>({});

  const onResults = useCallback((results: Results) => {
    if (!canvasRef.current || !webcamRef.current?.video) return;

    const canvasCtx = canvasRef.current.getContext('2d');
    if (!canvasCtx) return;

    // Set canvas dimensions to match video
    canvasRef.current.width = webcamRef.current.video.videoWidth;
    canvasRef.current.height = webcamRef.current.video.videoHeight;

    canvasCtx.save();
    canvasCtx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    
    setHandsDetected(results.multiHandLandmarks.length > 0);

    if (results.multiHandLandmarks) {
      for (let i = 0; i < results.multiHandLandmarks.length; i++) {
        const landmarks = results.multiHandLandmarks[i];
        const label = results.multiHandedness[i].label; // Left or Right

        // Draw landmarks
        drawConnectors(canvasCtx, landmarks, HAND_CONNECTIONS, { color: '#00FF00', lineWidth: 5 });
        drawLandmarks(canvasCtx, landmarks, { color: '#FF0000', lineWidth: 2 });

        // Punch Detection Logic
        const wrist = landmarks[0];
        const prevPos = prevHandsPos.current[label];

        if (prevPos) {
          const dz = prevPos.z - wrist.z;
          const now = Date.now();
          if (dz > PUNCH_THRESHOLD && now - lastPunchTime > COOL_DOWN) {
            const isNearCenter = Math.abs(wrist.x - 0.5) < 0.2 && Math.abs(wrist.y - 0.5) < 0.3;

            if (isNearCenter) {
              const power = Math.floor(dz * 1000);
              setScore(prev => prev + power);
              setPunchPower(power);
              setLastPunchTime(now);
              setHitOffset({
                x: Math.random() * 20 - 10,
                rotate: Math.random() * 10 - 5
              });
              setIsHitting(true);
              setTimeout(() => setIsHitting(false), 150);
            }
          }
        }

        prevHandsPos.current[label] = { x: wrist.x, y: wrist.y, z: wrist.z };
      }
    }
    canvasCtx.restore();
  }, [lastPunchTime]);

  useEffect(() => {
    const hands = new Hands({
      locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
    });

    hands.setOptions({
      maxNumHands: 2,
      modelComplexity: 1,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });

    hands.onResults(onResults);

    if (webcamRef.current?.video) {
      const camera = new Camera(webcamRef.current.video, {
        onFrame: async () => {
          if (webcamRef.current?.video) {
            await hands.send({ image: webcamRef.current.video });
          }
        },
        width: 1280,
        height: 720,
      });
      camera.start();
    }

    return () => {
      hands.close();
    };
  }, [onResults]);

  return (
    <div className="relative w-full h-screen bg-zinc-950 overflow-hidden flex flex-col items-center justify-center font-sans">
      {/* Background Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px]"></div>

      {/* Header Stats */}
      <div className="absolute top-8 left-8 right-8 flex justify-between items-start z-20">
        <div className="flex flex-col gap-1">
          <h1 className="text-4xl font-black text-white tracking-tighter uppercase italic">
            Iron Fist <span className="text-red-600">Trainer</span>
          </h1>
          <div className="flex items-center gap-2 text-zinc-500 font-mono text-xs uppercase tracking-widest">
            <div className={`w-2 h-2 rounded-full ${handsDetected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
            {handsDetected ? 'Hands Tracked' : 'Searching for hands...'}
          </div>
        </div>

        <div className="flex gap-6">
          <div className="flex flex-col items-end">
            <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">Total Score</span>
            <span className="text-5xl font-black text-white font-mono leading-none">
              {score.toLocaleString().padStart(6, '0')}
            </span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">Last Impact</span>
            <span className="text-5xl font-black text-red-600 font-mono leading-none">
              {punchPower}
            </span>
          </div>
        </div>
      </div>

      {/* Game Area */}
      <div className="relative w-full max-w-5xl aspect-video rounded-3xl overflow-hidden border border-white/10 shadow-2xl bg-black">
        {/* Webcam Feed */}
        <Webcam
          ref={webcamRef}
          mirrored
          className="absolute inset-0 w-full h-full object-cover opacity-60 grayscale brightness-75"
          videoConstraints={{ width: 1280, height: 720, facingMode: 'user' }}
        />

        {/* Tracking Canvas */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full object-cover z-10 pointer-events-none"
        />

        {/* Virtual Punch Bag */}
        <div className="absolute inset-0 flex items-center justify-center z-10">
          <motion.div
            animate={{
              scale: isHitting ? 1.1 : 1,
              rotate: isHitting ? hitOffset.rotate : 0,
              x: isHitting ? hitOffset.x : 0,
            }}
            transition={{ type: 'spring', stiffness: 500, damping: 15 }}
            className="relative w-48 h-80"
          >
            {/* Bag Shadow */}
            <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 w-32 h-8 bg-black/40 blur-xl rounded-full"></div>
            
            {/* Bag Body */}
            <div className={`w-full h-full bg-zinc-900 border-4 ${isHitting ? 'border-red-600 shadow-[0_0_40px_rgba(220,38,38,0.4)]' : 'border-zinc-800'} rounded-[40px] relative overflow-hidden transition-colors duration-150`}>
              {/* Texture/Highlights */}
              <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent"></div>
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1 h-full bg-white/5"></div>
              
              {/* Branding */}
              <div className="absolute inset-0 flex flex-col items-center justify-center opacity-20 select-none">
                <Target size={64} className="text-white mb-2" />
                <span className="text-xs font-black text-white tracking-[0.5em] uppercase">Impact</span>
              </div>
            </div>

            {/* Chains */}
            <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-1 h-20 bg-zinc-700"></div>
            <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-12 h-4 bg-zinc-800 rounded-full"></div>
          </motion.div>
        </div>

        {/* Impact Visuals */}
        <AnimatePresence>
          {isHitting && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1.5 }}
              exit={{ opacity: 0, scale: 2 }}
              className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none"
            >
              <div className="w-64 h-64 rounded-full border-8 border-red-600/30 animate-ping"></div>
              <div className="absolute text-6xl font-black text-white italic drop-shadow-[0_0_10px_rgba(0,0,0,0.5)]">
                POW!
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Start Overlay */}
        {!gameStarted && (
          <div className="absolute inset-0 bg-black/80 z-50 flex flex-col items-center justify-center p-12 text-center">
            <div className="w-24 h-24 bg-red-600 rounded-full flex items-center justify-center mb-8 shadow-[0_0_50px_rgba(220,38,38,0.5)]">
              <Zap size={48} className="text-white fill-white" />
            </div>
            <h2 className="text-5xl font-black text-white uppercase italic mb-4 tracking-tighter">Ready to Train?</h2>
            <p className="text-zinc-400 max-w-md mb-12 text-lg">
              Face the camera. Keep your hands up. Punch the virtual bag to score points based on your speed and impact.
            </p>
            <button
              onClick={() => setGameStarted(true)}
              className="px-12 py-4 bg-white text-black font-black uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all duration-300 transform hover:scale-105 active:scale-95 rounded-full"
            >
              Enter the Ring
            </button>
          </div>
        )}
      </div>

      {/* Footer Instructions */}
      <div className="mt-12 flex gap-12 text-zinc-500 uppercase font-bold tracking-widest text-[10px]">
        <div className="flex items-center gap-2">
          <Hand size={14} className="text-red-600" />
          <span>Keep hands visible</span>
        </div>
        <div className="flex items-center gap-2">
          <Target size={14} className="text-red-600" />
          <span>Aim for the center</span>
        </div>
        <div className="flex items-center gap-2">
          <Zap size={14} className="text-red-600" />
          <span>Speed = Power</span>
        </div>
      </div>

      {/* Floating UI Elements */}
      <div className="absolute bottom-8 right-8 flex flex-col gap-4 items-end">
        <div className="bg-zinc-900/50 backdrop-blur-md border border-white/5 p-4 rounded-2xl flex items-center gap-4">
          <div className="w-10 h-10 bg-zinc-800 rounded-lg flex items-center justify-center">
            <Trophy size={20} className="text-yellow-500" />
          </div>
          <div>
            <div className="text-[8px] text-zinc-500 uppercase font-black">Personal Best</div>
            <div className="text-xl font-black text-white font-mono">12,450</div>
          </div>
        </div>
      </div>
    </div>
  );
}

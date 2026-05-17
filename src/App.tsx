import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Info, Loader2 } from 'lucide-react';

// --- Game Constants & Data ---
const ROOM_WIDTH = 800;
const ROOM_HEIGHT = 600;
const PLAYER_SIZE = 48;
const PLAYER_SPEED = 5;

type GameObject = {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  name: string;
  message: string;
  isCollidable?: boolean;
  isDoor?: boolean;
  targetRoom?: string;
  targetPos?: { x: number, y: number, dir?: string };
  render: () => React.ReactNode;
};



const doorToLounge: GameObject = {
  id: 'door_lounge',
  x: ROOM_WIDTH - 150,
  y: ROOM_HEIGHT * 0.65 - 200,
  w: 120,
  h: 200,
  name: 'Lorong Gelap',
  message: 'Buka pintu dan pindah ke ruangan misterius?',
  isCollidable: false,
  isDoor: true,
  targetRoom: 'lounge',
  targetPos: { x: 100, y: 450, dir: 'right' },
  render: () => (
    <div className="w-full h-full absolute bottom-0 flex items-end justify-center group cursor-pointer transition-transform duration-300 origin-bottom hover:scale-[1.03]">
      {/* Outer Door Frame */}
      <div className="w-[110px] h-full bg-[#eaddce] rounded-t-[60px] border-t-[10px] border-x-[10px] border-[#d4c3b3] shadow-[0_5px_20px_rgba(0,0,0,0.08)] flex items-end justify-center pb-0 relative">
         {/* Inner Frame */}
         <div className="w-[85px] h-[180px] bg-[#f4ebe1] rounded-t-[50px] shadow-[inset_0_4px_8px_rgba(0,0,0,0.05)] border-t-[8px] border-x-[8px] border-white flex items-end justify-center p-2 pb-0">
            {/* Dark doorway area */}
            <div className="w-[60px] h-[160px] bg-[#293054] rounded-t-[40px] shadow-[inset_0_6px_15px_rgba(0,0,0,0.6)] flex relative overflow-hidden">
               {/* Door itself open inwards */}
               <div className="absolute right-0 top-0 bottom-0 w-[45px] bg-[#fdfeff] rounded-tl-[40px] border-l-4 border-indigo-200/60 shadow-[-6px_0_15px_rgba(0,0,0,0.4)] flex items-center">
                  {/* Knob */}
                  <div className="absolute left-1.5 w-3.5 h-4 bg-indigo-600 rounded-full border-2 border-indigo-800 shadow-sm flex items-center justify-center">
                    <div className="w-1 h-1.5 bg-white/60 rounded-full"></div>
                  </div>
               </div>
            </div>
         </div>
         {/* Stepped Base extensions */}
         <div className="absolute bottom-0 -left-4 w-6 h-6 bg-[#d4c3b3] rounded-t border-x border-t border-[#c4b19d] shadow-[0_2px_4px_rgba(0,0,0,0.1)]"></div>
         <div className="absolute bottom-0 -right-4 w-6 h-6 bg-[#d4c3b3] rounded-t border-x border-t border-[#c4b19d] shadow-[0_2px_4px_rgba(0,0,0,0.1)]"></div>
         <div className="absolute bottom-0 border-x-2 border-t-2 border-white left-[-6px] w-5 h-8 bg-[#f4ebe1] rounded-t shadow-[0_2px_4px_rgba(0,0,0,0.1)] z-10"></div>
         <div className="absolute bottom-0 border-x-2 border-t-2 border-white right-[-6px] w-5 h-8 bg-[#f4ebe1] rounded-t shadow-[0_2px_4px_rgba(0,0,0,0.1)] z-10"></div>
      </div>
    </div>
  )
};

const doorToMain: GameObject = {
  id: 'door_main',
  x: 50,
  y: ROOM_HEIGHT * 0.65 - 200,
  w: 120,
  h: 200,
  name: 'Cahaya Ruangan',
  message: 'Kembali ke ruang kerja?',
  isCollidable: false,
  isDoor: true,
  targetRoom: 'main',
  targetPos: { x: 650, y: 450, dir: 'left' },
  render: () => (
    <div className="w-full h-full absolute bottom-0 flex items-end justify-center group cursor-pointer transition-transform duration-300 origin-bottom hover:scale-[1.03]">
      {/* Outer Door Frame */}
      <div className="w-[110px] h-full bg-[#3d3838] rounded-t-[60px] border-t-[10px] border-x-[10px] border-[#222020] shadow-[0_5px_20px_rgba(0,0,0,0.5)] flex items-end justify-center pb-0 relative">
         {/* Inner Frame */}
         <div className="w-[85px] h-[180px] bg-[#2e2a2a] rounded-t-[50px] shadow-[inset_0_4px_8px_rgba(0,0,0,0.2)] border-t-[8px] border-x-[8px] border-[#444] flex items-end justify-center p-2 pb-0">
            {/* Bright doorway area */}
            <div className="w-[60px] h-[160px] bg-[#f4ebe1] rounded-t-[40px] shadow-[inset_0_6px_25px_rgba(255,255,255,0.8)] flex relative overflow-hidden">
               {/* Door itself open outwards/inwards */}
               <div className="absolute left-0 top-0 bottom-0 w-[45px] bg-[#1a1818] rounded-tr-[40px] border-r-4 border-[#333] shadow-[6px_0_15px_rgba(0,0,0,0.6)] flex items-center">
                  {/* Knob */}
                  <div className="absolute right-1.5 w-3.5 h-4 bg-zinc-400 rounded-full border-2 border-zinc-600 shadow-sm flex items-center justify-center">
                    <div className="w-1 h-1.5 bg-white/30 rounded-full"></div>
                  </div>
               </div>
            </div>
         </div>
         {/* Stepped Base extensions */}
         <div className="absolute bottom-0 -right-4 w-6 h-6 bg-[#222020] rounded-t border-x border-t border-[#111] shadow-[0_2px_4px_rgba(0,0,0,0.5)]"></div>
         <div className="absolute bottom-0 -left-4 w-6 h-6 bg-[#222020] rounded-t border-x border-t border-[#111] shadow-[0_2px_4px_rgba(0,0,0,0.5)]"></div>
         <div className="absolute bottom-0 border-x-2 border-t-2 border-[#555] right-[-6px] w-5 h-8 bg-[#2e2a2a] rounded-t shadow-[0_2px_4px_rgba(0,0,0,0.3)] z-10"></div>
         <div className="absolute bottom-0 border-x-2 border-t-2 border-[#555] left-[-6px] w-5 h-8 bg-[#2e2a2a] rounded-t shadow-[0_2px_4px_rgba(0,0,0,0.3)] z-10"></div>
      </div>
    </div>
  )
};

const initialRooms: Record<string, {name: string, floorColor: string, wallColor: string, baseboardColor: string, trimColor: string, objects: GameObject[]}> = {
  'main': {
    name: 'Ruang Kerja',
    floorColor: '#efe3d1',
    wallColor: '#f4ebe1',
    baseboardColor: '#dccdb6',
    trimColor: '#e3d5c1',
    objects: [doorToLounge]
  },
  'lounge': {
    name: 'Ruang Gelap',
    floorColor: '#2a2626',
    wallColor: '#2e2a2a',
    baseboardColor: '#1a1818',
    trimColor: '#222020',
    objects: [doorToMain]
  }
};

export default function App() {
  const [currentRoomId, setCurrentRoomId] = useState('main');
  const [rooms, setRooms] = useState(initialRooms);
  const [isLoading, setIsLoading] = useState(false);
  
  const roomObjects = rooms[currentRoomId].objects;

  const [playerInfo, setPlayerInfo] = useState({ x: 400, y: 450, dir: 'down' });
  const [isMoving, setIsMoving] = useState(false);
  const [dialog, setDialog] = useState<{name: string, message: string} | null>(null);
  const [nearbyObject, setNearbyObject] = useState<GameObject | null>(null);
  
  // Ref for tracking keyboard input continuously
  const keysRef = useRef<{ [key: string]: boolean }>({});
  const playerRef = useRef({ x: 400, y: 450, dir: 'down' });
  const requestRef = useRef<number>(0);
  const isMovingRef = useRef(false);
  const roomObjectsRef = useRef(roomObjects);
  const isLoadingRef = useRef(false);

  useEffect(() => {
    roomObjectsRef.current = roomObjects;
  }, [roomObjects]);

  useEffect(() => {
    isLoadingRef.current = isLoading;
  }, [isLoading]);

  // --- Transition Logic ---
  const handleTransition = (targetRoom: string, targetPos?: {x: number, y: number, dir?: string}) => {
    setIsLoading(true);
    setDialog(null);
    keysRef.current = {};
    setIsMoving(false);
    isMovingRef.current = false;
    setTimeout(() => {
      setCurrentRoomId(targetRoom);
      if (targetPos) {
        setPlayerInfo(prev => ({ ...prev, x: targetPos.x, y: targetPos.y, dir: targetPos.dir || prev.dir }));
        playerRef.current = { x: targetPos.x, y: targetPos.y, dir: targetPos.dir || playerRef.current.dir };
      }
      setTimeout(() => setIsLoading(false), 200);
    }, 1200);
  };

  // --- Input Handling ---
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isLoadingRef.current) return;
      keysRef.current[e.key.toLowerCase()] = true;
      if (e.key === 'e' || e.key === 'E' || e.key === ' ') {
        e.preventDefault();
        // Since event has generic closure context, best to use setState callback to get latest or rely on nearbyObject from state
        setNearbyObject(currNearby => {
            if (currNearby) {
                if (currNearby.isDoor && currNearby.targetRoom) {
                    handleTransition(currNearby.targetRoom, currNearby.targetPos);
                } else {
                    setDialog({ name: currNearby.name, message: currNearby.message });
                }
            }
            return currNearby;
        });
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // --- Collision Detection ---
  const checkCollision = (newX: number, newY: number) => {
    // 65% of room height minus some headroom
    const floorLimitY = (ROOM_HEIGHT * 0.65) - 30;
    if (newY < floorLimitY || newY + PLAYER_SIZE > ROOM_HEIGHT) {
      return true;
    }

    const hitShrink = 12; // Allow overlap for nicer 2.5D visual
    for (const obj of roomObjectsRef.current) {
      if (obj.isCollidable) {
        if (
          newX + hitShrink < obj.x + obj.w &&
          newX + PLAYER_SIZE - hitShrink > obj.x &&
          newY + hitShrink < obj.y + obj.h &&
          newY + PLAYER_SIZE - hitShrink > obj.y
        ) {
          return true;
        }
      }
    }
    return false;
  };

  // --- Game Loop ---
  const update = () => {
    let dx = 0;
    let dy = 0;
    
    if (isLoadingRef.current) {
        requestRef.current = requestAnimationFrame(update);
        return;
    }
    
    if (keysRef.current['arrowup'] || keysRef.current['w']) dy -= PLAYER_SPEED;
    if (keysRef.current['arrowdown'] || keysRef.current['s']) dy += PLAYER_SPEED;
    if (keysRef.current['arrowleft'] || keysRef.current['a']) dx -= PLAYER_SPEED;
    if (keysRef.current['arrowright'] || keysRef.current['d']) dx += PLAYER_SPEED;

    const currentlyMoving = dx !== 0 || dy !== 0;
    if (currentlyMoving !== isMovingRef.current) {
        isMovingRef.current = currentlyMoving;
        setIsMoving(currentlyMoving);
    }

    if (currentlyMoving) {
      // Hide dialog on move
      setDialog(curr => curr !== null ? null : curr);

      if (dx !== 0 && dy !== 0) {
        const length = Math.sqrt(dx * dx + dy * dy);
        dx = (dx / length) * PLAYER_SPEED;
        dy = (dy / length) * PLAYER_SPEED;
      }

      let newX = playerRef.current.x;
      let newY = playerRef.current.y;
      let newDir = playerRef.current.dir;

      if (Math.abs(dx) > Math.abs(dy)) {
        newDir = dx > 0 ? 'right' : 'left';
      } else {
        newDir = dy > 0 ? 'down' : 'up';
      }

      if (!checkCollision(playerRef.current.x + dx, playerRef.current.y)) {
        newX += dx;
      }
      if (!checkCollision(newX, playerRef.current.y + dy)) {
        newY += dy;
      }

      playerRef.current = { x: newX, y: newY, dir: newDir };
      setPlayerInfo({ x: newX, y: newY, dir: newDir });
    }

    // Interaction Check
    let foundNearby = null;
    const INTERACT_DISTANCE = 45;
    const pxCenter = playerRef.current.x + PLAYER_SIZE / 2;
    const pyCenter = playerRef.current.y + PLAYER_SIZE / 2;

    for (const obj of roomObjectsRef.current) {
      const testX = Math.max(obj.x, Math.min(pxCenter, obj.x + obj.w));
      const testY = Math.max(obj.y, Math.min(pyCenter, obj.y + obj.h));
      const distance = Math.sqrt((pxCenter - testX)**2 + (pyCenter - testY)**2);

      if (distance < INTERACT_DISTANCE) {
        foundNearby = obj;
        break;
      }
    }
    
    // Quick setState optimization: Only update if changed
    setNearbyObject(curr => curr === foundNearby ? curr : foundNearby);
    
    requestRef.current = requestAnimationFrame(update);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(update);
    return () => cancelAnimationFrame(requestRef.current);
  }, []);

  const cameraX = playerInfo.x - ROOM_WIDTH / 2 + PLAYER_SIZE / 2;

  return (
    <div className="min-h-screen bg-[#111] font-body flex flex-col items-center justify-center p-4 selection:bg-rose-500 selection:text-white">
      {/* Header */}
      <div className="mb-6 flex flex-col items-center">
        <div className="flex gap-3 mb-3">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-neutral-900/60 text-neutral-300 rounded-full text-sm font-medium backdrop-blur-md border border-neutral-700/50 shadow-sm">
            <Info size={16} className="text-sky-400" /> Demo Interaktif
          </div>
        </div>
        <h1 className="text-4xl md:text-5xl font-bold font-sans text-white mb-2 drop-shadow-md">
          {rooms[currentRoomId].name}
        </h1>
        <p className="text-neutral-400 font-medium tracking-wide">
          Gunakan <kbd className="px-1.5 py-0.5 bg-neutral-800 text-neutral-300 rounded mx-1 font-mono hover:bg-neutral-700 transition">WASD</kbd> untuk berjalan dan <kbd className="px-1.5 py-0.5 bg-neutral-800 text-neutral-300 rounded mx-1 font-mono hover:bg-neutral-700 transition">E</kbd> untuk interaksi
        </p>
      </div>

      {/* Main Game Container */}
      <div 
        className="relative rounded-[40px] shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden border-[16px] ring-8 ring-black/20 transition-colors duration-1000"
        style={{ width: ROOM_WIDTH, height: ROOM_HEIGHT, borderColor: rooms[currentRoomId].trimColor }}
      >
        {/* Wall */}
        <div className="absolute top-0 left-0 right-0 h-[65%] border-b-[16px] transition-colors duration-1000" style={{ backgroundColor: rooms[currentRoomId].wallColor, borderBottomColor: rooms[currentRoomId].baseboardColor }}>
           <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(currentColor 2px, transparent 2px)', color: currentRoomId === 'main' ? '#000' : '#fff', backgroundSize: '40px 40px', backgroundPosition: `${20 - cameraX}px 20px` }} />
           <div className="absolute bottom-0 inset-x-0 h-4 shadow-[inset_0_2px_0_rgba(255,255,255,0.4)] transition-colors duration-1000" style={{ backgroundColor: rooms[currentRoomId].trimColor }} />
        </div>
        
        {/* Floor */}
        <div className="absolute bottom-0 left-0 right-0 h-[35%] transition-colors duration-1000" style={{ backgroundColor: rooms[currentRoomId].floorColor }}>
           <div className="absolute inset-x-0 -top-40 bottom-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(currentColor 2px, transparent 2px)', color: currentRoomId === 'main' ? '#000' : '#fff', backgroundSize: '60px 20px', backgroundPosition: `${30 - cameraX / 1.5}px 10px`, transform: 'perspective(500px) rotateX(60deg) scale(1.5)' }} />
        </div>
        
        {/* Dynamic Lighting/Vignette */}
        <div className="absolute inset-0 pointer-events-none mix-blend-multiply transition-colors z-40 duration-1000" style={{ background: currentRoomId === 'lounge' ? 'radial-gradient(circle at 50% 50%, rgba(0,0,0,0.2) 20%, rgba(0,0,0,0.8) 100%)' : 'radial-gradient(circle at 50% 50%, transparent 40%, rgba(0,0,0,0.12) 100%)' }} />

        {/* World Container (Translates continuously) */}
        <div className="absolute inset-0 z-20" style={{ transform: `translateX(${-cameraX}px)` }}>
          {/* Objects */}
          {roomObjects.map((obj) => (
            <div
              key={obj.id}
              className={`absolute z-${obj.isCollidable ? 20 : 0}`} // Ensure rug is at bottom
              style={{ left: obj.x, top: obj.y, width: obj.w, height: obj.h }}
            >
              {obj.render()}
            </div>
          ))}

        {/* Player Character */}
        <div
          className="absolute z-30 transition-none"
          style={{
            left: playerInfo.x,
            top: playerInfo.y,
            width: PLAYER_SIZE,
            height: PLAYER_SIZE,
          }}
        >
          <div className={`relative w-full h-full ${playerInfo.dir === 'left' ? '-scale-x-100' : ''}`}>
             {/* Character Shadow */}
             <div className="absolute -bottom-2.5 left-1.5 right-1.5 h-6 bg-black/20 rounded-[100%] blur-[4px]" />
             
             {/* Animated Body Container */}
             <motion.div 
               className="absolute inset-0 origin-bottom"
               animate={isMoving ? { y: [-2, 2, -2], rotate: [-2, 2, -2] } : { y: 0, rotate: 0 }}
               transition={{ duration: 0.35, repeat: Infinity, ease: 'linear' }}
             >
                {/* Body */}
                <div className="absolute bottom-0 left-1 right-1 h-8 bg-indigo-500 rounded-xl shadow-[inset_0_-4px_0_rgba(0,0,0,0.2)] border-2 border-indigo-700 overflow-hidden">
                   {/* Tiny belt or shirt detail */}
                   <div className="absolute bottom-2 left-0 right-0 h-1 bg-indigo-400/50" />
                </div>
                
                {/* Head */}
                <div className={`absolute -top-5 left-0 right-0 h-10 ${playerInfo.dir === 'up' ? 'bg-[#c9957f]' : 'bg-[#fcd5ce]'} rounded-full shadow-[inset_0_-3px_0_rgba(0,0,0,0.15)] border-2 border-[#b57a66]`}>
                    {/* Hair */}
                    <div className="absolute -top-1 left-0 right-0 h-4 bg-indigo-950 rounded-t-full" />
                    {playerInfo.dir === 'down' && <div className="absolute top-2 left-1/2 -translate-x-1/2 w-4 h-2 bg-indigo-950 rounded-b-full" />}

                    {/* Eyes */}
                    {playerInfo.dir !== 'up' && (
                      <div className={`absolute top-4 ${playerInfo.dir === 'right' ? 'right-2' : 'left-1/2 -translate-x-1/2'} flex gap-1.5`}>
                         <motion.div animate={{ scaleY: [1, 1, 0.1, 1, 1] }} transition={{ duration: 4, repeat: Infinity, times: [0, 0.95, 0.96, 0.97, 1] }} className="w-1.5 h-2 bg-neutral-800 rounded-full" />
                         <motion.div animate={{ scaleY: [1, 1, 0.1, 1, 1] }} transition={{ duration: 4, repeat: Infinity, times: [0, 0.95, 0.96, 0.97, 1] }} className="w-1.5 h-2 bg-neutral-800 rounded-full" />
                      </div>
                    )}
                </div>
             </motion.div>
          </div>
        </div>
        </div>

        {/* Interaction Prompt Overlay */}
        <AnimatePresence>
          {nearbyObject && !dialog && (
            <motion.div
              initial={{ opacity: 0, y: 15, x: '-50%' }}
              animate={{ opacity: 1, y: 0, x: '-50%' }}
              exit={{ opacity: 0, y: 10, x: '-50%' }}
              className="absolute bottom-8 left-1/2 bg-neutral-900/90 text-white px-5 py-3 rounded-full font-sans shadow-2xl z-40 backdrop-blur-md border border-neutral-700/50 flex items-center justify-center gap-2 text-sm whitespace-nowrap"
            >
              <div className="animate-pulse bg-white text-black font-bold h-6 w-6 rounded flex items-center justify-center text-xs shadow-sm">E</div>
              <span className="font-medium text-neutral-200">Periksa {nearbyObject.name}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Dialog Overlay */}
        <AnimatePresence>
          {dialog && (
            <div className="absolute inset-0 z-50 pointer-events-none flex items-end justify-center pb-8 px-8">
               <motion.div
                 initial={{ opacity: 0, y: 20, scale: 0.95 }}
                 animate={{ opacity: 1, y: 0, scale: 1 }}
                 exit={{ opacity: 0, y: 10, scale: 0.95 }}
                 transition={{ type: "spring", stiffness: 300, damping: 25 }}
                 className="w-full max-w-lg bg-white pointer-events-auto border-4 border-neutral-800 rounded-2xl p-6 shadow-[0_20px_60px_rgba(0,0,0,0.4)] relative overflow-hidden"
               >
                 <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-rose-400 via-fuchsia-500 to-indigo-500" />
                 
                 <div className="flex justify-between items-start mb-2">
                    <h2 className="text-2xl font-bold font-sans text-neutral-900 tracking-tight">{dialog.name}</h2>
                 </div>
                 
                 <p className="text-neutral-600 font-body text-lg leading-relaxed mb-5">
                   {dialog.message}
                 </p>
                 
                 <div className="flex justify-end">
                    <button 
                      onClick={() => setDialog(null)}
                      className="px-5 py-2.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 font-semibold rounded-xl transition-colors cursor-pointer border-2 border-transparent hover:border-neutral-300"
                    >
                      Bagus! (Tutup)
                    </button>
                 </div>
               </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Loading Transition Overlay */}
        <AnimatePresence>
           {isLoading && (
             <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0 z-50 bg-black flex flex-col items-center justify-center text-white"
             >
                <Loader2 size={48} className="animate-spin mb-4 text-rose-500" />
                <p className="font-mono text-sm text-neutral-400 tracking-widest uppercase">MEMUAT RUANGAN...</p>
             </motion.div>
           )}
        </AnimatePresence>
      </div>

      {/* Mobile Controls */}
      <div className="mt-8 flex gap-6 sm:hidden bg-neutral-800/50 p-4 rounded-3xl backdrop-blur-md border border-neutral-700/50">
        <div className="grid grid-cols-3 gap-2">
           <div />
           <button 
             className="w-14 h-14 bg-neutral-700 hover:bg-neutral-600 rounded-xl flex items-center justify-center text-white active:bg-neutral-500 shadow-lg border border-neutral-600 transition-colors"
             onPointerDown={() => keysRef.current['arrowup'] = true}
             onPointerUp={() => keysRef.current['arrowup'] = false}
             onPointerCancel={() => keysRef.current['arrowup'] = false}
           >W</button>
           <div />
           <button 
             className="w-14 h-14 bg-neutral-700 hover:bg-neutral-600 rounded-xl flex items-center justify-center text-white active:bg-neutral-500 shadow-lg border border-neutral-600 transition-colors"
             onPointerDown={() => keysRef.current['arrowleft'] = true}
             onPointerUp={() => keysRef.current['arrowleft'] = false}
             onPointerCancel={() => keysRef.current['arrowleft'] = false}
           >A</button>
           <button 
             className="w-14 h-14 bg-neutral-700 hover:bg-neutral-600 rounded-xl flex items-center justify-center text-white active:bg-neutral-500 shadow-lg border border-neutral-600 transition-colors"
             onPointerDown={() => keysRef.current['arrowdown'] = true}
             onPointerUp={() => keysRef.current['arrowdown'] = false}
             onPointerCancel={() => keysRef.current['arrowdown'] = false}
           >S</button>
           <button 
             className="w-14 h-14 bg-neutral-700 hover:bg-neutral-600 rounded-xl flex items-center justify-center text-white active:bg-neutral-500 shadow-lg border border-neutral-600 transition-colors"
             onPointerDown={() => keysRef.current['arrowright'] = true}
             onPointerUp={() => keysRef.current['arrowright'] = false}
             onPointerCancel={() => keysRef.current['arrowright'] = false}
           >D</button>
        </div>
        <button 
          className="w-24 bg-rose-500 hover:bg-rose-400 rounded-xl flex flex-col items-center justify-center text-white font-bold active:bg-rose-600 shadow-lg shadow-rose-500/20 border border-rose-400 transition-colors"
          onClick={() => {
            const currNearby = nearbyObject;
            if (currNearby) {
                if (currNearby.isDoor && currNearby.targetRoom) {
                    handleTransition(currNearby.targetRoom, currNearby.targetPos);
                } else {
                    setDialog({ name: currNearby.name, message: currNearby.message });
                }
            }
          }}
        >
          <div className="text-sm opacity-80 mb-1">E</div>
          <div>Aksi</div>
        </button>
      </div>
    </div>
  );
}

import React, { useMemo, useEffect, useRef } from 'react';

interface MapVisualizationProps {
  active: boolean;
  progress: number; // 0 to 100
  showPickup?: boolean;
  showDropoff?: boolean;
}

export const MapVisualization: React.FC<MapVisualizationProps> = React.memo(({ active, progress, showPickup, showDropoff }) => {
  // Direct DOM ref for performance (bypasses React render cycle for 60fps animation)
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<number>(0);
  const timeRef = useRef(0);
  
  // Structured City Generation (Grid Layout)
  const city = useMemo(() => {
    const buildings = [];
    const gridSize = 100;
    const range = 4; // 9x9 grid roughly

    for (let x = -range; x <= range; x++) {
      for (let y = -range; y <= range; y++) {
        // Create a clear path in the middle for the road
        if (Math.abs(x) < 1) continue; 
        
        // Random gaps for variety
        if (Math.random() > 0.75) continue; 

        const height = 60 + Math.random() * 240;
        buildings.push({
          id: `${x}-${y}`,
          x: x * gridSize + (Math.random() * 20 - 10),
          y: y * gridSize + (Math.random() * 20 - 10),
          w: 60 + Math.random() * 20,
          h: 60 + Math.random() * 20,
          d: height,
          hue: Math.random() > 0.5 ? 210 : 190, // Cyan/Blue theme
          delay: Math.random() * 2
        });
      }
    }

    return { buildings };
  }, []);

  // Animation Loop - Manipulates DOM directly for zero-lag
  useEffect(() => {
    const animate = () => {
      timeRef.current += 0.008;
      const t = timeRef.current;

      let rotX, rotZ, transY, scale;

      if (active) {
        // CHASE MODE: Low angle, "Need for Speed" style cam, banks on turns
        rotX = 75 + Math.sin(t * 0.5) * 2; 
        rotZ = Math.sin(t * 0.3) * 8; 
        transY = 20; // Lower to ground
        scale = 1.6;
      } else {
        // ORBIT MODE: High angle, steady rotation
        rotX = 55;
        rotZ = t * 3;
        transY = 0;
        scale = 0.9;
      }

      if (mapContainerRef.current) {
        mapContainerRef.current.style.transform = `
          perspective(1200px) 
          rotateX(${rotX}deg) 
          rotateZ(${rotZ}deg) 
          translateY(${transY}%) 
          scale(${scale})
        `;
      }

      requestRef.current = requestAnimationFrame(animate);
    };

    requestRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(requestRef.current);
  }, [active]);

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden bg-[#020617] z-0">
      <style>{`
        .transform-style-3d { transform-style: preserve-3d; }
        .map-container { 
            will-change: transform;
            transition: transform 1.2s cubic-bezier(0.2, 0.8, 0.2, 1); 
        }
        
        @keyframes pulse-building {
            0%, 100% { box-shadow: 0 0 10px rgba(6, 182, 212, 0.1) inset; border-color: rgba(6, 182, 212, 0.3); }
            50% { box-shadow: 0 0 30px rgba(6, 182, 212, 0.4) inset; border-color: rgba(6, 182, 212, 0.8); }
        }

        @keyframes dash {
            to { stroke-dashoffset: -100; }
        }
      `}</style>

      {/* 3D Container - Ref controlled */}
      <div className="w-full h-full flex items-center justify-center transform-style-3d map-container" ref={mapContainerRef}>
        
        {/* Floor Grid */}
        <div className="absolute inset-[-200%] bg-[#020617] transform-style-3d" 
             style={{ transform: 'translateZ(-100px)' }}>
             <div className="absolute inset-0 opacity-20" 
                  style={{ 
                      backgroundImage: 'linear-gradient(rgba(56, 189, 248, 0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(56, 189, 248, 0.3) 1px, transparent 1px)', 
                      backgroundSize: '100px 100px',
                      transform: 'scale(1)'
                  }} 
             />
             {/* Horizon Fade */}
             <div className="absolute inset-0 bg-[radial-gradient(circle,transparent_30%,#020617_70%)]" />
        </div>

        {/* City Layer */}
        <div className="relative transform-style-3d">
            
            {/* Buildings */}
            {city.buildings.map((b) => (
                <div key={b.id} 
                    className="absolute transform-style-3d"
                    style={{
                        left: '50%', top: '50%',
                        width: b.w, height: b.h,
                        transform: `translate3d(${b.x}px, ${b.y}px, 0)`
                    }}>
                    
                    {/* Building Body - Translucent Tech Look */}
                    <div className="absolute inset-0 bg-slate-900/90 border border-cyan-900/50 transform-style-3d backdrop-blur-sm" 
                         style={{ 
                             transform: `translateZ(${b.d / 2}px)`,
                             height: '100%',
                             backgroundColor: `hsla(${b.hue}, 60%, 5%, 0.8)`,
                             animation: `pulse-building ${3 + Math.random()}s infinite alternate ${b.delay}s`
                         }}>
                         {/* Top Edge Highlight */}
                         <div className="absolute top-0 left-0 right-0 h-[1px] bg-cyan-400/50 box-shadow-[0_0_10px_cyan]" />
                    </div>
                    
                    {/* Sides */}
                    <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-slate-950 to-slate-800 origin-bottom transform-style-3d" 
                         style={{ height: b.d, transform: 'rotateX(-90deg)' }} />
                    <div className="absolute top-0 right-0 h-full bg-gradient-to-t from-slate-950 to-slate-800 origin-left transform-style-3d" 
                         style={{ width: b.d, transform: 'rotateY(90deg)' }} />
                    <div className="absolute top-0 left-0 h-full bg-gradient-to-t from-slate-950 to-slate-800 origin-right transform-style-3d" 
                         style={{ width: b.d, transform: 'rotateY(-90deg)' }} />
                     <div className="absolute top-0 left-0 w-full bg-gradient-to-t from-slate-950 to-slate-800 origin-top transform-style-3d" 
                         style={{ height: b.d, transform: 'rotateX(90deg)' }} />
                         
                    {/* Roof Cap */}
                    <div className="absolute inset-0 bg-slate-900 transform-style-3d border border-cyan-500/20"
                         style={{ transform: `translateZ(${b.d}px)` }} />
                </div>
            ))}

            {/* Road Network */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] transform-style-3d pointer-events-none">
                <svg width="100%" height="100%" viewBox="0 0 800 800" className="overflow-visible" style={{ transform: 'translateZ(2px)' }}>
                     <defs>
                         <filter id="neon" x="-50%" y="-50%" width="200%" height="200%">
                             <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
                             <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
                         </filter>
                         <linearGradient id="roadGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="#0891b2" stopOpacity="0" />
                            <stop offset="50%" stopColor="#22d3ee" stopOpacity="1" />
                            <stop offset="100%" stopColor="#0891b2" stopOpacity="0" />
                         </linearGradient>
                     </defs>
                     
                     {/* Road Base */}
                     <path 
                        d="M 400 700 Q 200 700 200 400 T 400 100" 
                        fill="none" 
                        stroke="#0f172a" 
                        strokeWidth="50" 
                        strokeLinecap="round"
                        className="opacity-80"
                     />
                     
                     {/* Neon Path */}
                     <path 
                        d="M 400 700 Q 200 700 200 400 T 400 100" 
                        fill="none" 
                        stroke="url(#roadGrad)" 
                        strokeWidth="6" 
                        strokeLinecap="round"
                        filter="url(#neon)"
                     />
                     
                     {/* Animated Dash Lines */}
                     {active && (
                        <path 
                            d="M 400 700 Q 200 700 200 400 T 400 100" 
                            fill="none" 
                            stroke="#fff" 
                            strokeWidth="2" 
                            strokeDasharray="20 60"
                            className="animate-[dash_0.8s_linear_infinite]"
                        />
                     )}
                </svg>
            </div>

            {/* Vehicle */}
            {active && (
                <div className="absolute top-1/2 left-1/2 z-50 will-change-transform"
                     style={{
                         width: 0, height: 0,
                         offsetPath: "path('M 400 700 Q 200 700 200 400 T 400 100')",
                         offsetDistance: `${progress}%`,
                         transform: 'translate(-400px, -400px) translateZ(10px)'
                     }}>
                     <div className="relative transform-style-3d scale-125">
                         {/* Car Body - Voxel Style */}
                         <div className="absolute -translate-x-1/2 -translate-y-1/2 w-8 h-14 bg-white rounded-md shadow-[0_0_30px_rgba(255,255,255,0.6)]">
                             {/* Headlights */}
                             <div className="absolute -top-1 left-1 w-1 h-20 bg-gradient-to-t from-transparent to-cyan-300 opacity-60 blur-sm transform -skew-x-6 origin-bottom" />
                             <div className="absolute -top-1 right-1 w-1 h-20 bg-gradient-to-t from-transparent to-cyan-300 opacity-60 blur-sm transform skew-x-6 origin-bottom" />
                             
                             {/* Taillights */}
                             <div className="absolute bottom-0 w-full flex justify-between px-1.5 pb-0.5">
                                 <div className="w-1.5 h-1 bg-red-600 box-shadow-[0_0_5px_red]" />
                                 <div className="w-1.5 h-1 bg-red-600 box-shadow-[0_0_5px_red]" />
                             </div>
                         </div>
                     </div>
                </div>
            )}

            {/* Markers */}
            {showPickup && (
                <div className="absolute left-[400px] top-[700px] -translate-x-1/2 -translate-y-1/2 transform-style-3d" style={{ transform: 'translateZ(20px)' }}>
                     <div className="relative group">
                         <div className="w-4 h-4 bg-green-500 rounded-full shadow-[0_0_20px_#22c55e] animate-pulse" />
                         <div className="absolute bottom-full left-1/2 -translate-x-1/2 w-[1px] h-[100px] bg-gradient-to-t from-green-500 to-transparent" />
                         <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 px-2 py-1 bg-black/60 backdrop-blur rounded text-[10px] font-bold text-green-400 uppercase tracking-widest whitespace-nowrap border border-green-500/30">
                            Pickup Point
                         </div>
                     </div>
                </div>
            )}

            {showDropoff && (
                <div className="absolute left-[400px] top-[100px] -translate-x-1/2 -translate-y-1/2 transform-style-3d" style={{ transform: 'translateZ(20px)' }}>
                     <div className="relative group">
                         <div className="w-4 h-4 bg-red-500 rounded-full shadow-[0_0_20px_#ef4444] animate-pulse" />
                         <div className="absolute bottom-full left-1/2 -translate-x-1/2 w-[1px] h-[100px] bg-gradient-to-t from-red-500 to-transparent" />
                         <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 px-2 py-1 bg-black/60 backdrop-blur rounded text-[10px] font-bold text-red-400 uppercase tracking-widest whitespace-nowrap border border-red-500/30">
                            Destination
                         </div>
                     </div>
                </div>
            )}

        </div>

        {/* Screen Vignette */}
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_0%,#020617_90%)]" />
      </div>
    </div>
  );
});

MapVisualization.displayName = "MapVisualization";
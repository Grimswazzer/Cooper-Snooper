import { useEffect, useState, useRef } from "react";

interface TrackingArrowProps {
  bearingToDog: number;
  phoneHeading: number;
  signal?: number;
}

export function TrackingArrow({ bearingToDog, phoneHeading, signal = 100 }: TrackingArrowProps) {
  const [rotation, setRotation] = useState(0);
  const prevRotationRef = useRef(0);

  const getArrowColor = () => {
    if (signal < 10) return "#FF0000"; // Bright Red
    if (signal <= 20) return "#FFA500"; // Bright Orange
    return "#00FF00"; // Default Green
  };

  const arrowColor = getArrowColor();

  useEffect(() => {
    // Calculate relative bearing: Bearing - Heading
    const targetRotation = (bearingToDog - phoneHeading);
    
    // Normalize target to be relative to the previous rotation to find the shortest path
    // This prevents the arrow from spinning 360 degrees when crossing the 180/-180 boundary
    let diff = (targetRotation - (prevRotationRef.current % 360) + 540) % 360 - 180;
    const nextRotation = prevRotationRef.current + diff;
    
    setRotation(nextRotation);
    prevRotationRef.current = nextRotation;
  }, [bearingToDog, phoneHeading]);

  return (
    <div className="relative flex items-center justify-center w-80 h-80 md:w-[28rem] md:h-[28rem]">
      {/* Outer Compass Ring */}
      <div 
        className="absolute inset-0 rounded-full border-2 border-primary/20"
        style={{
          background: 'radial-gradient(circle, rgba(0,255,0,0.05) 0%, rgba(0,255,0,0) 70%)'
        }}
      >
        {/* Ticks */}
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <div 
                key={deg}
                className="absolute w-1 h-2 bg-primary/20 top-0 left-1/2 origin-bottom"
                style={{ 
                    transform: `translateX(-50%) rotate(${deg}deg) translateY(0) translateY(9.5rem) md:translateY(13.5rem)`, 
                    height: '10px' 
                }} 
            />
        ))}
      </div>

      {/* The Arrow Container - Rotates based on logic */}
      <div 
        className="relative transition-transform duration-300 ease-out will-change-transform"
        style={{ transform: `rotate(${rotation}deg)` }}
      >
        {/* Main Arrow SVG - Enlarged to accommodate centered tile */}
        <div className="filter drop-shadow-[0_0_20px_rgba(0,255,0,0.8)]">
            <svg width="220" height="264" viewBox="0 0 24 28.8" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2.4L2 26.4L12 21.6L22 26.4L12 2.4Z" fill={arrowColor} stroke={signal < 10 ? "#330000" : (signal <= 20 ? "#332000" : "#003300")} strokeWidth="1.2" strokeLinejoin="round"/>
            </svg>
        </div>
        
        {/* Center Bearing Readout - Moved inside the arrow container so it rotates/stays centered with arrow */}
        <div 
          className="absolute top-[45%] left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-transform duration-300 ease-out"
          style={{ transform: `translate(-50%, -50%) rotate(${-rotation}deg)` }}
        >
          <div className="bg-background/90 backdrop-blur-md px-3 py-1.5 rounded-lg border border-primary/40 text-center shadow-[0_0_20px_rgba(0,255,0,0.2)]">
               <span className="text-[10px] text-primary/70 uppercase tracking-[0.2em] block mb-0.5">Bearing</span>
               <div className="text-2xl font-black font-mono text-primary hud-text-glow leading-none">
                  {Math.round(bearingToDog)}°
               </div>
          </div>
        </div>
      </div>
    </div>
  );
}

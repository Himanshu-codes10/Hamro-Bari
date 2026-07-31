import React from 'react';

interface HamroBariLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showSubtitle?: boolean;
  className?: string;
}

export function HamroBariIcon({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg 
      viewBox="0 0 100 100" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg" 
      className={className}
      aria-label="Hamro Bari Logo Icon"
    >
      {/* Green Emerald Brand Color #21B871 */}
      {/* Left Leg - Upper Slanted Segment */}
      <path d="M 28 10 H 42 L 36.5 42 H 22.5 Z" fill="#21B871" />
      
      {/* Left Leg - Lower Slanted Segment */}
      <path d="M 19.5 58 H 33.5 L 28 90 H 14 Z" fill="#21B871" />
      
      {/* Horizontal Crossbar with Left Pointed Arrowhead Tip */}
      <path d="M 2 50 L 22.5 44 H 75 V 56 H 21.2 Z" fill="#21B871" />
      
      {/* Right Leg - Full Continuous Slanted Pillar */}
      <path d="M 67 10 H 81 L 67 90 H 53 Z" fill="#21B871" />
    </svg>
  );
}

export default function HamroBariLogo({ 
  size = 'md', 
  showSubtitle = true, 
  className = '' 
}: HamroBariLogoProps) {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-10 h-10',
    lg: 'w-14 h-14'
  };

  const titleSizes = {
    sm: 'text-base',
    md: 'text-xl sm:text-2xl',
    lg: 'text-3xl sm:text-4xl'
  };

  const subtitleSizes = {
    sm: 'text-[7.5px] tracking-[0.16em]',
    md: 'text-[9px] sm:text-[10px] tracking-[0.2em]',
    lg: 'text-[11px] sm:text-[12px] tracking-[0.24em]'
  };

  return (
    <div className={`flex items-center gap-2.5 sm:gap-3.5 select-none ${className}`}>
      <HamroBariIcon className={`${iconSizes[size]} text-emerald-500 shrink-0 transition-transform group-hover:scale-105`} />
      <div className="flex flex-col">
        <span className={`font-serif font-bold leading-none text-slate-900 tracking-tight group-hover:text-emerald-700 transition-colors ${titleSizes[size]}`}>
          Hamro Bari
        </span>
        {showSubtitle && (
          <span className={`font-sans font-medium uppercase text-slate-400 mt-1 leading-none ${subtitleSizes[size]}`}>
            EMPOWERING THE HANDS THAT FEED US
          </span>
        )}
      </div>
    </div>
  );
}

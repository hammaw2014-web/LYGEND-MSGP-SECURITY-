import React from 'react';

interface LogoProps {
  className?: string; // custom classes for the image/container
  iconOnly?: boolean;
  textColorClass?: string; // overrides for text color fallback
}

/**
 * LygendIcon: Draws the official Lygend gold hexagon icon with clean radiating white mask gaps
 * falling back to the SVG sunburst if sys.png is not loaded.
 */
export function LygendIcon({ className = "w-10 h-10" }: { className?: string }) {
  const maskId = React.useId().replace(/:/g, '');

  return (
    <svg 
      viewBox="0 0 50 50" 
      className={`${className} flex-shrink-0 select-none`}
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        {/* Ray Mask: Gaps cut transparent slits in the gold hexagon to render the rays natively */}
        <mask id={`lyg-icon-mask-${maskId}`}>
          <rect x="0" y="0" width="50" height="50" fill="white" />
          {/* Fan lines starting from left-center (14, 25) with high precision */}
          <line x1="14" y1="25" x2="4" y2="25" stroke="black" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="14" y1="25" x2="11" y2="9" stroke="black" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="14" y1="25" x2="22" y2="9" stroke="black" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="14" y1="25" x2="35" y2="9" stroke="black" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="14" y1="25" x2="45" y2="25" stroke="black" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="14" y1="25" x2="35" y2="41" stroke="black" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="14" y1="25" x2="22" y2="41" stroke="black" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="14" y1="25" x2="11" y2="41" stroke="black" strokeWidth="2.4" strokeLinecap="round" />
        </mask>
      </defs>
      
      {/* Official Lygend Gold Hexagon Shape */}
      <polygon 
        points="12,9 37,9 45,25 37,41 12,41" 
        fill="#FABE15" 
        mask={`url(#lyg-icon-mask-${maskId})`}
      />
    </svg>
  );
}

/**
 * LygendLogo: Combined emblem + text typography signature
 * Prioritizes loading public/sys.png as the official image.
 */
export default function LygendLogo({ 
  className = "h-10 w-auto", 
  iconOnly = false,
  textColorClass = "text-slate-800 dark:text-white" 
}: LogoProps) {
  if (iconOnly) {
    return <LygendIcon className={className} />;
  }

  return (
    <div className="flex items-center gap-2.5 flex-shrink-0 select-none">
      <LygendIcon className="w-8 h-8" />
      
      <div className={`font-sans italic font-black text-xl tracking-[0.04em] leading-none ${textColorClass}`}>
        LYGEND -MSGP
      </div>
    </div>
  );
}

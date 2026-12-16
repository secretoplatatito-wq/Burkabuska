import React from 'react';

interface MonochromeStickerProps {
  presetId: 'hutao-monochrome' | 'prism-crest' | 'custom';
  customDataUrl: string | null;
  monochrome: boolean;
  className?: string;
}

/**
 * Transparent-alpha decorative sticker overlay.
 * Preserves transparent areas (alpha = 0) so underlying keyboard wallpapers show cleanly around the artwork.
 */
export const MonochromeStickerSvg: React.FC<MonochromeStickerProps> = ({
  presetId,
  customDataUrl,
  monochrome,
  className = '',
}) => {
  if (presetId === 'custom' && customDataUrl) {
    return (
      <img
        src={customDataUrl}
        alt="Custom keyboard sticker overlay"
        referrerPolicy="no-referrer"
        className={`pointer-events-none select-none object-contain ${monochrome ? 'grayscale contrast-125' : ''} ${className}`}
      />
    );
  }

  if (presetId === 'prism-crest') {
    return (
      <svg
        viewBox="0 0 160 160"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`pointer-events-none select-none ${className}`}
        aria-hidden="true"
      >
        <polygon
          points="80,14 138,52 122,126 38,126 22,52"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeOpacity="0.85"
          fill="currentColor"
          fillOpacity="0.06"
        />
        <polygon
          points="80,32 120,60 108,112 52,112 40,60"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeOpacity="0.65"
        />
        <line x1="80" y1="14" x2="80" y2="126" stroke="currentColor" strokeWidth="1.25" strokeOpacity="0.5" />
        <line x1="22" y1="52" x2="138" y2="52" stroke="currentColor" strokeWidth="1.25" strokeOpacity="0.4" />
        <circle cx="80" cy="76" r="10" stroke="currentColor" strokeWidth="2" />
      </svg>
    );
  }

  // Monochrome parlor-hat & plum-blossom chibi sticker motif on 100% transparent background
  return (
    <svg
      viewBox="0 0 180 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      {/* Floating small companion spirit */}
      <path
        d="M138 42C146 42 152 48 152 56C152 63 147 68 143 70C141 71 139 69 138 67C136 69 134 71 132 70C128 68 124 63 124 56C124 48 130 42 138 42Z"
        stroke="currentColor"
        strokeWidth="2.2"
        fill="currentColor"
        fillOpacity="0.08"
      />
      <circle cx="134" cy="54" r="1.8" fill="currentColor" />
      <circle cx="142" cy="54" r="1.8" fill="currentColor" />

      {/* Parlor hat silhouette */}
      <path
        d="M36 66C52 55 112 55 128 66C116 72 48 72 36 66Z"
        stroke="currentColor"
        strokeWidth="2.6"
        fill="currentColor"
        fillOpacity="0.14"
      />
      <path
        d="M54 60L62 34C64 28 100 28 102 34L110 60"
        stroke="currentColor"
        strokeWidth="2.6"
        fill="currentColor"
        fillOpacity="0.1"
      />
      {/* Plum blossom crest on hat */}
      <circle cx="96" cy="48" r="5" stroke="currentColor" strokeWidth="2" />
      <circle cx="102" cy="43" r="3.5" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="91" cy="43" r="3.5" stroke="currentColor" strokeWidth="1.6" />

      {/* Chibi hair & face contour */}
      <path
        d="M52 70C46 92 44 124 48 142M112 70C118 92 120 124 116 142"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M58 72C58 95 68 112 82 112C96 112 106 95 106 72"
        stroke="currentColor"
        strokeWidth="2.4"
        fill="currentColor"
        fillOpacity="0.06"
      />
      {/* Star-pupil monochrome eyes */}
      <circle cx="71" cy="88" r="4.2" stroke="currentColor" strokeWidth="2" />
      <path d="M71 85.5V90.5M68.5 88H73.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="93" cy="88" r="4.2" stroke="currentColor" strokeWidth="2" />
      <path d="M93 85.5V90.5M90.5 88H95.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      {/* Playful smile */}
      <path
        d="M77 99C79.5 102 84.5 102 87 99"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Collar & coat shoulders */}
      <path
        d="M56 116L82 128L108 116L114 150H50L56 116Z"
        stroke="currentColor"
        strokeWidth="2.4"
        fill="currentColor"
        fillOpacity="0.1"
      />
    </svg>
  );
};

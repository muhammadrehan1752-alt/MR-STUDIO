import React from 'react';

interface ObjectIllustrationProps {
  type: 'desk-tray' | 'pendant-bar';
  accentHex?: string;
}

export const ObjectIllustration: React.FC<ObjectIllustrationProps> = ({
  type,
  accentHex = '#1D4ED8',
}) => {
  if (type === 'desk-tray') {
    return (
      <div className="relative flex h-full w-full items-center justify-center bg-[#E9E9E6] p-6">
        <svg
          viewBox="0 0 400 300"
          className="h-full w-full max-w-[340px]"
          aria-label="Datum Architectural Desk Tray technical studio rendering"
        >
          <defs>
            <linearGradient id="trayTop" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#D8D9DC" />
              <stop offset="100%" stopColor="#A9ADB5" />
            </linearGradient>
            <linearGradient id="traySide" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#6D727B" />
              <stop offset="100%" stopColor="#464A52" />
            </linearGradient>
          </defs>
          {/* Architectural grid hairlines */}
          <line x1="40" y1="220" x2="360" y2="220" stroke="#C7C8C4" strokeWidth="1" />
          <line x1="200" y1="40" x2="200" y2="260" stroke="#D5D6D2" strokeWidth="1" strokeDasharray="3 4" />

          {/* Soft ambient shadow */}
          <polygon points="75,186 225,244 335,176 185,124" fill="#111214" opacity="0.1" />

          {/* Tray extruded side */}
          <polygon points="65,165 220,224 220,238 65,179" fill="url(#traySide)" />
          <polygon points="220,224 335,156 335,170 220,238" fill="#32353B" />

          {/* Tray top plane */}
          <polygon
            points="65,165 180,98 335,156 220,224"
            fill="url(#trayTop)"
            stroke="#595E66"
            strokeWidth="1"
          />

          {/* Milled recess 1 */}
          <polygon
            points="92,160 180,109 255,137 167,188"
            fill="#8E939B"
            stroke="#5E636B"
            strokeWidth="0.8"
          />
          <polygon points="96,161 180,113 248,139 164,187" fill="#B5B8BF" />

          {/* Milled recess 2 (cork / cobalt pen channel) */}
          <polygon
            points="178,192 266,141 312,158 224,209"
            fill="#7D828A"
            stroke="#5E636B"
            strokeWidth="0.8"
          />
          {/* Minimalist instrument pen resting inside channel */}
          <line
            x1="196"
            y1="194"
            x2="288"
            y2="141"
            stroke="#141518"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <line
            x1="274"
            y1="149"
            x2="288"
            y2="141"
            stroke={accentHex}
            strokeWidth="5"
            strokeLinecap="round"
          />

          {/* Subtle drafting dimension marks */}
          <text x="65" y="262" fill="#686B70" fontSize="10" fontFamily="JetBrains Mono, monospace">
            240 × 108 × 16 MM
          </text>
          <text x="278" y="262" fill="#686B70" fontSize="10" fontFamily="JetBrains Mono, monospace">
            6061-T6
          </text>
        </svg>
      </div>
    );
  }

  return (
    <div className="relative flex h-full w-full items-center justify-center bg-[#E9E9E6] p-6">
      <svg
        viewBox="0 0 400 300"
        className="h-full w-full max-w-[340px]"
        aria-label="Lintel Linear Pendant Bar technical studio rendering"
      >
        <defs>
          <linearGradient id="pendantBeam" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1E2025" />
            <stop offset="50%" stopColor="#434750" />
            <stop offset="100%" stopColor="#1A1C20" />
          </linearGradient>
          <linearGradient id="lightCone" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFF7E2" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#FFF7E2" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Ceiling datum */}
        <line x1="60" y1="42" x2="340" y2="42" stroke="#B7B9B5" strokeWidth="1.5" />
        {/* Coaxial suspension wires */}
        <line x1="115" y1="42" x2="115" y2="148" stroke="#4B4F57" strokeWidth="1.2" />
        <line x1="285" y1="42" x2="285" y2="148" stroke="#4B4F57" strokeWidth="1.2" />
        <rect x="111" y="42" width="8" height="4" fill="#181A1F" />
        <rect x="281" y="42" width="8" height="4" fill="#181A1F" />

        {/* Diffused warm illumination cone */}
        <polygon points="75,160 325,160 355,255 45,255" fill="url(#lightCone)" />

        {/* Extruded aluminum luminaire profile */}
        <rect
          x="65"
          y="148"
          width="270"
          height="13"
          rx="1.5"
          fill="url(#pendantBeam)"
        />
        {/* Recessed optical diffuser */}
        <rect x="74" y="159" width="252" height="3" fill="#FFF8E8" />
        {/* End cap accent line */}
        <rect x="331" y="148" width="4" height="13" fill={accentHex} />

        {/* Table horizon line */}
        <line x1="40" y1="255" x2="360" y2="255" stroke="#C7C8C4" strokeWidth="1" />
        <text x="65" y="274" fill="#686B70" fontSize="10" fontFamily="JetBrains Mono, monospace">
          SPAN 1200 MM · 2100 LM
        </text>
        <text x="270" y="274" fill="#686B70" fontSize="10" fontFamily="JetBrains Mono, monospace">
          CRI 97+
        </text>
      </svg>
    </div>
  );
};

import { THEMES } from '../../domain/constants/themes.js';

export function courseSvgBanner(themeKey) {
  const th = THEMES[themeKey] || THEMES.emerald;
  return `
    <svg viewBox="0 0 400 120" preserveAspectRatio="xMidYMid slice" class="w-full h-full">
      <defs>
        <linearGradient id="g-${themeKey}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${th.from}" />
          <stop offset="100%" stop-color="${th.to}" />
        </linearGradient>
      </defs>
      <rect width="400" height="120" fill="url(#g-${themeKey})" />
      <circle cx="52" cy="18" r="68" fill="rgba(255,255,255,0.09)" />
      <circle cx="95" cy="108" r="52" fill="rgba(255,255,255,0.07)" />
      <path d="M0 96 Q 110 50 220 90 T 400 72 L 400 120 L 0 120 Z" fill="rgba(0,0,0,0.12)" />
    </svg>
  `;
}

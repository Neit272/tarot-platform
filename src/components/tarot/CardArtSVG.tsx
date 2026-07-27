'use client';

import React from 'react';
import { TarotCard } from '@/types/tarot';

interface CardArtSVGProps {
  card: TarotCard;
  isReversed?: boolean;
  className?: string;
}

export default function CardArtSVG({ card, isReversed = false, className = '' }: CardArtSVGProps) {
  const { id, arcana, suit } = card;

  // Elemental Color Themes
  const getTheme = () => {
    switch (suit) {
      case 'wands':
        return {
          primary: '#f59e0b',
          secondary: '#ef4444',
          bgGradient: ['#450a0a', '#1e1b4b', '#09090e'],
          glow: '#f59e0b',
        };
      case 'cups':
        return {
          primary: '#06b6d4',
          secondary: '#3b82f6',
          bgGradient: ['#082f49', '#1e1b4b', '#09090e'],
          glow: '#06b6d4',
        };
      case 'swords':
        return {
          primary: '#c084fc',
          secondary: '#818cf8',
          bgGradient: ['#2e1065', '#1e1b4b', '#09090e'],
          glow: '#c084fc',
        };
      case 'pentacles':
        return {
          primary: '#10b981',
          secondary: '#f59e0b',
          bgGradient: ['#064e3b', '#1e1b4b', '#09090e'],
          glow: '#10b981',
        };
      default:
        return {
          primary: '#f59e0b',
          secondary: '#a855f7',
          bgGradient: ['#1e152a', '#0d091a', '#09090e'],
          glow: '#f59e0b',
        };
    }
  };

  const theme = getTheme();

  return (
    <svg
      viewBox="0 0 170 260"
      className={`w-full h-full rounded-lg ${isReversed ? 'rotate-180' : ''} ${className}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={`bgGrad-${card.id}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={theme.bgGradient[0]} />
          <stop offset="50%" stopColor={theme.bgGradient[1]} />
          <stop offset="100%" stopColor={theme.bgGradient[2]} />
        </linearGradient>

        <radialGradient id="goldGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fef08a" stopOpacity="1" />
          <stop offset="50%" stopColor="#f59e0b" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#d97706" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Background fill */}
      <rect width="170" height="260" rx="8" fill={`url(#bgGrad-${card.id})`} />

      {/* Decorative Ornaments Frame */}
      <rect x="8" y="8" width="154" height="244" rx="6" fill="none" stroke={theme.primary} strokeWidth="1" opacity="0.4" />
      <rect x="12" y="12" width="146" height="236" rx="4" fill="none" stroke={theme.secondary} strokeWidth="0.5" opacity="0.3" />

      {/* Top Header Card Title */}
      <text x="85" y="30" fill="#fef08a" fontSize="11" fontFamily="serif" fontWeight="bold" textAnchor="middle">
        {card.nameVi}
      </text>

      {/* Bottom Subtitle / Number */}
      <text x="85" y="244" fill={theme.primary} fontSize="9" fontFamily="sans-serif" letterSpacing="1" textAnchor="middle" opacity="0.8">
        {card.name.toUpperCase()}
      </text>
    </svg>
  );
}

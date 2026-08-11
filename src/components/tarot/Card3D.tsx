'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { TarotCard } from '@/types/tarot';
import Image from 'next/image';
import CardArtSVG from './CardArtSVG';

interface Card3DProps {
  card?: TarotCard;
  isFlipped?: boolean;
  isReversed?: boolean;
  onClick?: () => void;
  width?: number;
  height?: number;
  showLabel?: boolean;
  positionLabel?: string;
  className?: string;
  disabled?: boolean;
  noShadow?: boolean;
}

export default function Card3D({
  card,
  isFlipped = false,
  isReversed = false,
  onClick,
  width = 122,
  height = 203,
  showLabel = true,
  positionLabel,
  className = '',
  disabled = false,
  noShadow = false,
}: Card3DProps) {
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const [imgError, setImgError] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (disabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    setRotateX(-y / 20);
    setRotateY(x / 20);
  };

  const handleMouseLeave = () => {
    setRotateX(0);
    setRotateY(0);
  };

  // Ultra high performance mode for 78 face-down cards in the deck fan
  if (disabled && !isFlipped) {
    return (
      <div className={`flex flex-col items-center select-none ${className}`}>
        <div
          className={`relative rounded-[8px] border-2 border-[var(--border-main)] bg-[#121110] overflow-hidden transform-gpu ${
            noShadow ? 'shadow-none' : 'shadow-[3px_3px_0px_var(--border-main)]'
          }`}
          style={{ width, height }}
        >
          <Image
            src="/card-back.jpg"
            alt="Tarot Card Back"
            fill
            sizes="120px"
            className="object-cover rounded-[6px]"
            priority={false}
          />
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col items-center select-none ${className}`}>
      {/* Minimal Position Badge */}
      {positionLabel && (
        <span className="mb-2 text-[10px] font-sans font-bold tracking-wider uppercase px-3 py-1 rounded bg-[var(--bg-subtle)] text-[var(--text-main)] border-1.5 border-[var(--border-main)] shadow-[1.5px_1.5px_0px_var(--border-main)] whitespace-nowrap">
          {positionLabel}
        </span>
      )}

      {/* 3D Card Perspective Wrapper */}
      <motion.div
        className={`perspective-1000 relative transform-gpu ${disabled ? 'cursor-default' : 'cursor-pointer'}`}
        style={{ width, height }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onClick={!disabled ? onClick : undefined}
        whileHover={!disabled ? { y: -5 } : undefined}
        transition={{ type: 'spring', stiffness: 280, damping: 22 }}
      >
        {/* CRITICAL: NO overflow-hidden here! overflow-hidden flattens 3D preserve-3d context */}
        <motion.div
          className={`w-full h-full relative rounded-[8px] border-2 border-[var(--border-main)] ${
            noShadow ? 'shadow-none' : 'shadow-[3px_3px_0px_var(--border-main)]'
          }`}
          style={{ transformStyle: 'preserve-3d' }}
          animate={{
            rotateY: isFlipped ? 180 : 0,
            rotateX: disabled ? 0 : rotateX,
            rotateZ: disabled ? 0 : rotateY * 0.3,
          }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* CARD BACK (Face Down - Visible when rotateY = 0) */}
          <div
            className="absolute inset-0 w-full h-full rounded-[6px] bg-[#121110] overflow-hidden flex items-center justify-center p-[1px]"
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              transform: 'rotateY(0deg) translateZ(1px)',
            }}
          >
            <div className="relative w-full h-full rounded-[5px] overflow-hidden">
              <Image
                src="/card-back.jpg"
                alt="Tarot Card Back"
                fill
                sizes="(max-width: 768px) 122px, 210px"
                className="object-cover rounded-[5px]"
                priority
              />
            </div>
          </div>

          {/* CARD FRONT (Face Up - Visible when rotateY = 180) */}
          <div
            className="absolute inset-0 w-full h-full rounded-[6px] bg-black overflow-hidden flex items-center justify-center p-0.5"
            style={{
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              transform: 'rotateY(180deg) translateZ(1px)',
            }}
          >
            {card && card.imageUrl && !imgError ? (
              <div className="relative w-full h-full flex items-center justify-center">
                <Image
                  src={card.imageUrl}
                  alt={card.nameVi}
                  fill
                  sizes="(max-width: 768px) 122px, 210px"
                  className={`object-contain rounded-[5px] ${isReversed ? 'rotate-180' : ''}`}
                  priority
                  onError={() => setImgError(true)}
                />
              </div>
            ) : card ? (
              <CardArtSVG card={card} isReversed={isReversed} />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-[var(--bg-subtle)] p-2 text-center">
                <span className="font-serif text-xs text-[var(--text-main)] font-bold">Tarot Card</span>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>

      {/* Label under card if revealed */}
      {showLabel && isFlipped && card && (
        <motion.div
          initial={{ opacity: 0, y: 3 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-2.5 text-center"
        >
          <p className="font-serif font-bold text-xs text-[var(--text-main)] tracking-wide">
            {card.nameVi} {isReversed ? '(Ngược)' : ''}
          </p>
        </motion.div>
      )}
    </div>
  );
}

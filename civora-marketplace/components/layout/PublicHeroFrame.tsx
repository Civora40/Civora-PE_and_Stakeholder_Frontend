'use client';

import React from 'react';
import Image from 'next/image';

interface PublicHeroFrameProps {
  imageSrc: string;
  imageAlt: string;
  eyebrow: string;
  titleLine1: string;
  titleLine2: string;
  subtitle: React.ReactNode;
  metaLeft: string;
  metaRight: React.ReactNode;
  rightSlot?: React.ReactNode;
  children?: React.ReactNode;
}

/**
 * Shared Ferrovant × Civora Full-Bleed Framed Hero Container.
 * Matches the exact geometry, floating-navbar inset, scrim, typography, and
 * bottom metadata bar of the main landing page (/) across all public pages.
 */
export function PublicHeroFrame({
  imageSrc,
  imageAlt,
  eyebrow,
  titleLine1,
  titleLine2,
  subtitle,
  metaLeft,
  metaRight,
  rightSlot,
  children,
}: PublicHeroFrameProps) {
  return (
    <section className="p-2 sm:p-3.5 bg-[#F6F8FB]">
      <div className="relative rounded-[22px] sm:rounded-[28px] overflow-hidden bg-[#001237] min-h-[540px] lg:min-h-[620px] flex flex-col justify-between text-white">
        <Image
          src={imageSrc}
          alt={imageAlt}
          fill
          priority
          unoptimized
          className="object-cover object-center"
        />
        {/* Exact Civora directional navy scrim matching main landing page */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#001237]/92 via-[#001237]/75 to-[#001237]/42" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#001237]/95 via-transparent to-[#001237]/50" />

        {/* Top spacer for floating fixed navbar */}
        <div className="h-24 sm:h-28 shrink-0" />

        {/* Main Hero Body */}
        <div className="relative z-10 max-w-[1200px] w-full mx-auto px-4 sm:px-8 py-5 sm:py-6 space-y-6">
          <div className={rightSlot ? 'grid grid-cols-1 lg:grid-cols-12 gap-8 items-center' : 'space-y-5 max-w-3xl'}>
            <div className={rightSlot ? 'lg:col-span-7 space-y-5' : 'space-y-5'}>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 border border-white/20 backdrop-blur-xs max-w-full">
                <span className="w-2 h-2 rounded-full bg-[#4FAAA7] shrink-0" />
                <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.12em] text-white/90 truncate">
                  {eyebrow}
                </span>
              </div>

              <h1 className="text-[32px] sm:text-[50px] lg:text-[62px] font-normal tracking-[-0.03em] leading-[1.06] text-white break-words">
                {titleLine1}
                <br />
                <span className="text-[#D8F2F0]">{titleLine2}</span>
              </h1>

              <p className="text-sm sm:text-[17px] text-white/80 leading-relaxed max-w-[580px]">
                {subtitle}
              </p>
            </div>

            {rightSlot && <div className="lg:col-span-5">{rightSlot}</div>}
          </div>

          {children}
        </div>

        {/* Bottom Metadata Anchor Bar */}
        <div className="relative z-10 max-w-[1200px] w-full mx-auto px-4 sm:px-8 pb-6 pt-6">
          <div className="border-t border-white/15 pt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.12em] text-white/65">
            <span>{metaLeft}</span>
            <span>{metaRight}</span>
          </div>
        </div>
      </div>
    </section>
  );
}

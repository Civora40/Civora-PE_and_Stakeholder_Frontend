'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';

interface MarketplaceBrandProps {
  href?: string;
}

/**
 * Civora Brand Lockup
 */
export function MarketplaceBrand({ href = '/' }: MarketplaceBrandProps) {
  const inner = (
    <span className="inline-flex items-center gap-2.5 select-none">
      <Image
        src="/images/brand_mark.png"
        alt="Civora"
        width={30}
        height={33}
        unoptimized
        className="h-8 w-auto object-contain shrink-0"
      />
      <span className="font-['Encode_Sans_Condensed',sans-serif] text-lg sm:text-xl font-extrabold tracking-tight text-[#001237] leading-none">
        CIVORA
      </span>
    </span>
  );

  return (
    <Link href={href} className="inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4FAAA7] rounded-md">
      {inner}
    </Link>
  );
}

'use client';

import React from 'react';

export interface PasswordStrengthResult {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  barColor: string;
  textColor: string;
  widthPercent: number;
}

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  if (!password) {
    return {
      score: 0,
      label: '',
      barColor: 'bg-slate-200',
      textColor: 'text-slate-400',
      widthPercent: 0,
    };
  }

  let points = 0;
  if (password.length >= 8) points += 1;
  if (password.length >= 12) points += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) points += 1;
  if (/[0-9]/.test(password)) points += 1;
  if (/[^A-Za-z0-9]/.test(password)) points += 1;

  if (points <= 1) {
    return {
      score: 1,
      label: 'Weak',
      barColor: 'bg-rose-500',
      textColor: 'text-rose-600',
      widthPercent: 25,
    };
  }
  if (points === 2) {
    return {
      score: 2,
      label: 'Fair',
      barColor: 'bg-amber-500',
      textColor: 'text-amber-600',
      widthPercent: 50,
    };
  }
  if (points === 3 || points === 4) {
    return {
      score: 3,
      label: 'Good',
      barColor: 'bg-[#3B68DE]',
      textColor: 'text-[#3B68DE]',
      widthPercent: 75,
    };
  }
  return {
    score: 4,
    label: 'Strong',
    barColor: 'bg-[#4FAAA7]',
    textColor: 'text-[#001237]',
    widthPercent: 100,
  };
}

export function PasswordStrengthMeter({ password }: { password: string }) {
  const { score, label, barColor, textColor, widthPercent } =
    evaluatePasswordStrength(password);

  if (!password) return null;

  return (
    <div className="mt-2 space-y-1.5" aria-live="polite">
      {/* Smooth Strength Loader Bar */}
      <div className="h-1.5 w-full rounded-full bg-slate-200/80 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ease-out ${barColor}`}
          style={{ width: `${widthPercent}%` }}
        />
      </div>

      {/* 4-Step Indicator + Label */}
      <div className="flex items-center justify-between text-[11px]">
        <div className="flex items-center gap-1" aria-hidden="true">
          {[1, 2, 3, 4].map((seg) => (
            <span
              key={seg}
              className={`h-1 w-5 rounded-full transition-colors duration-300 ${
                score >= seg ? barColor : 'bg-slate-200'
              }`}
            />
          ))}
        </div>
        <span className={`font-bold ${textColor}`}>
          Password strength: {label}
        </span>
      </div>
    </div>
  );
}

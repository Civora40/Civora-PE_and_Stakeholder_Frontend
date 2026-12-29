'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronRight, AlertCircle, X, ArrowRight, ArrowUpRight } from 'lucide-react';

export function formatWatDate(iso?: string | null): string {
  if (!iso) return 'Not recorded';
  try {
    return new Intl.DateTimeFormat('en-NG', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Africa/Lagos',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function formatNgn(amount?: number | null): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) return 'Quote required';
  return `₦${Math.round(amount).toLocaleString('en-NG')}`;
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function PageHeader({
  breadcrumbs,
  eyebrow,
  title,
  subtitle,
  primaryAction,
  secondaryAction,
}: {
  breadcrumbs?: BreadcrumbItem[];
  eyebrow?: string;
  title: string;
  subtitle?: string;
  primaryAction?: React.ReactNode;
  secondaryAction?: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5 pb-1">
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={`${crumb.label}-${idx}`}>
              {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />}
              {crumb.href ? (
                <Link href={crumb.href} className="hover:text-[#001237] font-medium">
                  {crumb.label}
                </Link>
              ) : (
                <span className="font-semibold text-[#001237]">{crumb.label}</span>
              )}
            </React.Fragment>
          ))}
        </nav>
      )}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="min-w-0 space-y-1">
          {eyebrow && (
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#4FAAA7]">
              {eyebrow}
            </p>
          )}
          <h1 className="text-2xl sm:text-[28px] font-bold text-[#001237] tracking-[-0.02em] leading-tight">
            {title}
          </h1>
          {subtitle && <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">{subtitle}</p>}
        </div>
        {(primaryAction || secondaryAction) && (
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {secondaryAction}
            {primaryAction}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Clean White Elevated Stat Card matching the reference dashboard aesthetic
 * with subtle pill status badge and crisp numeric hierarchy.
 */
export function KpiCard({
  label,
  value,
  subtext,
  badge,
  href,
  linkLabel,
  tone = 'default',
  icon,
}: {
  label: string;
  value: string | number;
  subtext?: string;
  badge?: string;
  href?: string;
  linkLabel?: string;
  tone?: 'default' | 'teal' | 'warning' | 'success';
  icon?: React.ReactNode;
}) {
  const pillMap = {
    default: 'bg-[#EEF2F7] text-[#001237]',
    teal: 'bg-[#D8F2F0] text-[#001237]',
    warning: 'bg-amber-100 text-amber-900',
    success: 'bg-emerald-100 text-emerald-800',
  };

  return (
    <div className="bg-white border border-slate-200/75 rounded-[20px] p-5 flex flex-col justify-between gap-3 shadow-[0_1px_2px_rgba(0,18,55,0.03)] hover:border-slate-300/90 transition-all">
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-semibold text-slate-500 leading-snug">{label}</span>
        {badge ? (
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${pillMap[tone]}`}>
            {badge}
          </span>
        ) : icon ? (
          <span className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${pillMap[tone]}`}>
            {icon}
          </span>
        ) : null}
      </div>

      <div className="flex items-end justify-between gap-2">
        <div>
          <p className="text-3xl font-bold text-[#001237] tracking-[-0.03em] leading-none">
            {value}
          </p>
          {subtext && <p className="text-[11px] text-slate-400 mt-1.5">{subtext}</p>}
        </div>
        {href && linkLabel && (
          <Link
            href={href}
            className="text-[11px] font-bold text-[#001237] hover:text-[#4FAAA7] inline-flex items-center gap-0.5 shrink-0"
          >
            <span>{linkLabel}</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        )}
      </div>
    </div>
  );
}

/**
 * Signature Deep-Navy Hero Bento Card (Civora adaptation of the reference dark highlight card).
 */
export function HeroMetricCard({
  label,
  value,
  subtext,
  href,
  linkLabel,
  icon,
}: {
  label: string;
  value: string | number;
  subtext: string;
  href: string;
  linkLabel: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="bg-[#001237] text-white rounded-[20px] p-5 flex flex-col justify-between gap-3 shadow-sm relative overflow-hidden">
      <div
        className="absolute -right-8 -top-8 w-28 h-28 rounded-full bg-[#4FAAA7]/15 pointer-events-none"
        aria-hidden="true"
      />
      <div className="flex items-start justify-between gap-2 relative z-10">
        <span className="text-xs font-medium text-white/80">{label}</span>
        {icon && (
          <span className="w-8 h-8 rounded-xl bg-white/10 text-[#D8F2F0] flex items-center justify-center shrink-0">
            {icon}
          </span>
        )}
      </div>
      <div className="relative z-10">
        <p className="text-3xl font-bold tracking-[-0.03em] text-white leading-none">{value}</p>
        <p className="text-[11px] text-[#D8F2F0]/80 mt-2 leading-relaxed">{subtext}</p>
      </div>
      <Link
        href={href}
        className="relative z-10 inline-flex items-center gap-1 text-xs font-bold text-[#4FAAA7] hover:text-[#D8F2F0] pt-1"
      >
        <span>{linkLabel}</span>
        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
      </Link>
    </div>
  );
}

/**
 * Reference-style Segmented Ring / Donut Breakdown Card (real counts only, with accessible legend).
 */
export function DonutBreakdownCard({
  title,
  centerLabel,
  items,
}: {
  title: string;
  centerLabel: string;
  items: Array<{ label: string; count: number; color: string; detail?: string }>;
}) {
  const total = items.reduce((sum, i) => sum + i.count, 0);
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const segments = items.reduce<
    Array<{ label: string; count: number; color: string; detail?: string; pct: number; length: number; offset: number }>
  >((acc, item) => {
    const prevOffset = acc.length > 0 ? acc[acc.length - 1].offset + acc[acc.length - 1].length : 0;
    const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
    const length = total > 0 ? (item.count / total) * circumference : 0;
    acc.push({ ...item, pct, length, offset: prevOffset });
    return acc;
  }, []);

  return (
    <section className="bg-white border border-slate-200/75 rounded-[20px] p-5 flex flex-col justify-between gap-5 shadow-[0_1px_2px_rgba(0,18,55,0.03)]">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-[#001237]">{title}</h2>
        <span className="text-[11px] font-semibold text-slate-400">{total} total</span>
      </div>

      {/* Ring Graphic */}
      <div className="relative w-44 h-44 mx-auto flex items-center justify-center">
        <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90" aria-hidden="true">
          <circle
            cx="70"
            cy="70"
            r={radius}
            fill="none"
            stroke="#EEF2F7"
            strokeWidth="12"
          />
          {total > 0 &&
            segments.map((seg) => (
              <circle
                key={seg.label}
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={`${Math.max(0, seg.length - 6)} ${circumference}`}
                strokeDashoffset={-seg.offset}
              />
            ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
          <span className="text-xl font-bold text-[#001237] leading-none">{total}</span>
          <span className="text-[11px] text-slate-500 mt-1 leading-tight">{centerLabel}</span>
        </div>
      </div>

      {/* Dotted Legend Rows */}
      <ul className="space-y-2.5 text-xs">
        {segments.map((seg) => (
          <li key={seg.label} className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 min-w-0">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: seg.color }}
                aria-hidden="true"
              />
              <span className="text-slate-600 font-medium truncate">{seg.label}</span>
            </span>
            <span className="flex items-center gap-2 shrink-0">
              <span className="font-bold text-[#001237]">{seg.detail || seg.count}</span>
              <span className="text-[11px] text-slate-400 w-9 text-right">{seg.pct}%</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * Reference-style Rounded Vertical Pill Bar Chart Card (real counts only, accessible text labels).
 */
export function PillBarChartCard({
  title,
  subtitle,
  badge,
  bars,
}: {
  title: string;
  subtitle?: string;
  badge?: string;
  bars: Array<{ label: string; value: number; highlight?: boolean }>;
}) {
  const maxVal = Math.max(1, ...bars.map((b) => b.value));

  return (
    <section className="bg-white border border-slate-200/75 rounded-[20px] p-5 flex flex-col justify-between gap-4 shadow-[0_1px_2px_rgba(0,18,55,0.03)]">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-[#001237]">{title}</h2>
          {subtitle && <p className="text-[11px] text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        {badge && (
          <span className="px-2.5 py-1 rounded-full bg-[#F4F6F9] border border-slate-200/80 text-[11px] font-semibold text-slate-600 shrink-0">
            {badge}
          </span>
        )}
      </div>

      <div className="relative pt-4 pb-1">
        {/* Subtle horizontal reference gridlines */}
        <div
          className="absolute inset-x-0 top-4 bottom-8 flex flex-col justify-between pointer-events-none"
          aria-hidden="true"
        >
          {[0, 1, 2, 3].map((idx) => (
            <div key={idx} className="border-t border-dashed border-slate-100 w-full" />
          ))}
        </div>

        <div
          className="relative z-10 grid gap-3 items-end h-48"
          style={{ gridTemplateColumns: `repeat(${bars.length}, minmax(0, 1fr))` }}
        >
          {bars.map((bar) => {
            const heightPct = bar.value === 0 ? 6 : Math.max(14, Math.round((bar.value / maxVal) * 100));
            return (
              <div key={bar.label} className="flex flex-col items-center justify-end h-full gap-2">
                <span className="text-[11px] font-bold text-[#001237]">{bar.value}</span>
                <div className="w-full flex justify-center items-end flex-1">
                  <div
                    className={`w-full max-w-[34px] rounded-t-xl rounded-b-md transition-all ${
                      bar.highlight
                        ? 'bg-[#001237]'
                        : bar.value === 0
                          ? 'bg-slate-200'
                          : 'bg-[#4FAAA7]'
                    }`}
                    style={{ height: `${heightPct}%` }}
                    title={`${bar.label}: ${bar.value}`}
                  />
                </div>
                <span className="text-[10px] sm:text-[11px] font-medium text-slate-500 truncate max-w-full text-center">
                  {bar.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function SectionCard({
  title,
  subtitle,
  action,
  children,
  className = '',
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`bg-white border border-slate-200/75 rounded-[20px] overflow-hidden shadow-[0_1px_2px_rgba(0,18,55,0.03)] ${className}`}
    >
      <div className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-[#001237]">{title}</h2>
          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      <div className="px-5 pb-5">{children}</div>
    </section>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  primaryAction,
  secondaryAction,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  primaryAction?: React.ReactNode;
  secondaryAction?: React.ReactNode;
}) {
  return (
    <div className="bg-white border border-slate-200/75 rounded-[20px] p-8 sm:p-12 text-center space-y-3 shadow-[0_1px_2px_rgba(0,18,55,0.03)]">
      <div className="w-12 h-12 rounded-2xl bg-[#EEF2F7] text-[#001237] mx-auto flex items-center justify-center">
        {icon}
      </div>
      <div className="space-y-1 max-w-md mx-auto">
        <h3 className="text-base font-bold text-[#001237]">{title}</h3>
        <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">{description}</p>
      </div>
      {(primaryAction || secondaryAction) && (
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          {primaryAction}
          {secondaryAction}
        </div>
      )}
    </div>
  );
}

export function ConfirmActionModal({
  open,
  title,
  description,
  confirmLabel,
  tone = 'primary',
  requireReason = false,
  reasonLabel = 'Audit reason (required)',
  reasonPlaceholder = 'Enter the operational or policy reason for this action...',
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  tone?: 'primary' | 'danger';
  requireReason?: boolean;
  reasonLabel?: string;
  reasonPlaceholder?: string;
  onConfirm: (reason: string) => void;
  onClose: () => void;
}) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleConfirm = () => {
    if (requireReason && !reason.trim()) {
      setError('A written reason is required for audit logging.');
      return;
    }
    const val = reason.trim();
    setReason('');
    setError(null);
    onConfirm(val);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-[20px] border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <h3 id="confirm-modal-title" className="text-base font-bold text-[#001237]">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1 rounded-lg text-slate-400 hover:text-[#001237] hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{description}</p>
        {requireReason && (
          <div className="space-y-1.5">
            <label htmlFor="confirm-modal-reason" className="block text-xs font-semibold text-[#001237]">
              {reasonLabel}
            </label>
            <textarea
              id="confirm-modal-reason"
              rows={3}
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                if (error) setError(null);
              }}
              placeholder={reasonPlaceholder}
              className="w-full px-3 py-2.5 text-sm bg-[#F4F6F9] border border-slate-200 rounded-xl text-[#001237] placeholder:text-slate-400 focus:bg-white focus:outline-none"
            />
            {error && (
              <p role="alert" className="text-xs text-rose-700 font-medium flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {error}
              </p>
            )}
          </div>
        )}
        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-200 text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className={`px-4 py-2 rounded-xl text-xs font-bold text-white transition-colors ${
              tone === 'danger'
                ? 'bg-rose-600 hover:bg-rose-700'
                : 'bg-[#001237] hover:bg-[#18243D]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

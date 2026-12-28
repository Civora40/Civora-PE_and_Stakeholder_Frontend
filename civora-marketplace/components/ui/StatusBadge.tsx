'use client';

import React from 'react';
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  XCircle,
  Truck,
  FileText,
  Lock,
  ShieldCheck,
  ShieldAlert,
} from 'lucide-react';

type BadgeTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger' | 'purple';

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  info: 'bg-blue-50 text-blue-800 border-blue-200',
  success: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  warning: 'bg-amber-50 text-amber-900 border-amber-200',
  danger: 'bg-rose-50 text-rose-800 border-rose-200',
  purple: 'bg-indigo-50 text-indigo-800 border-indigo-200',
};

export function StatusBadge({
  label,
  tone = 'neutral',
  icon,
}: {
  label: string;
  tone?: BadgeTone;
  icon?: 'check' | 'clock' | 'warn' | 'error' | 'truck' | 'file' | 'lock' | 'verified' | 'unverified';
}) {
  const IconMap = {
    check: CheckCircle2,
    clock: Clock,
    warn: AlertTriangle,
    error: XCircle,
    truck: Truck,
    file: FileText,
    lock: Lock,
    verified: ShieldCheck,
    unverified: ShieldAlert,
  };
  const Icon = icon ? IconMap[icon] : null;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${TONE_CLASSES[tone]}`}
    >
      {Icon && <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
      <span>{label}</span>
    </span>
  );
}

export function rfqStatusMeta(status: string): { label: string; tone: BadgeTone; icon: 'file' | 'clock' | 'lock' | 'check' | 'error' } {
  switch (status) {
    case 'draft':
      return { label: 'Draft', tone: 'neutral', icon: 'file' };
    case 'submitted':
      return { label: 'Submitted (Open)', tone: 'info', icon: 'clock' };
    case 'acknowledged':
      return { label: 'Acknowledged (Locked)', tone: 'purple', icon: 'lock' };
    case 'quoted':
      return { label: 'Quotes Received', tone: 'warning', icon: 'file' };
    case 'accepted':
      return { label: 'Accepted', tone: 'success', icon: 'check' };
    case 'cancelled':
      return { label: 'Cancelled', tone: 'danger', icon: 'error' };
    default:
      return { label: status, tone: 'neutral', icon: 'file' };
  }
}

export function orderStageMeta(stage: string): { label: string; tone: BadgeTone; icon: 'clock' | 'truck' | 'check' | 'warn' | 'error' } {
  switch (stage) {
    case 'accepted':
      return { label: 'Order Confirmed', tone: 'info', icon: 'clock' };
    case 'dispatched':
      return { label: 'Dispatched', tone: 'info', icon: 'truck' };
    case 'partial_delivery':
      return { label: 'Partial Delivery', tone: 'warning', icon: 'truck' };
    case 'delivered':
      return { label: 'Delivered', tone: 'success', icon: 'check' };
    case 'delayed':
      return { label: 'Delayed', tone: 'warning', icon: 'warn' };
    case 'returned':
      return { label: 'Return Logged', tone: 'danger', icon: 'warn' };
    case 'dispute':
      return { label: 'In Dispute', tone: 'danger', icon: 'error' };
    case 'cancelled':
      return { label: 'Cancelled', tone: 'danger', icon: 'error' };
    default:
      return { label: stage, tone: 'neutral', icon: 'clock' };
  }
}

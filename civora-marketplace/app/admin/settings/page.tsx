'use client';

import React, { useState } from 'react';
import { Sliders, CheckCircle2 } from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import {
  PageHeader,
  SectionCard,
  ConfirmActionModal,
  formatWatDate,
} from '@/components/dashboard/DashboardPrimitives';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { MarketplacePolicySetting } from '@/types';

export default function AdminSettingsPage() {
  const { policySettings, updatePolicySetting } = useMarketplace();
  const [draftValues, setDraftValues] = useState<Record<string, string>>({});
  const [pendingUpdate, setPendingUpdate] = useState<{
    setting: MarketplacePolicySetting;
    nextValue: string;
  } | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  const handleConfirm = (reason: string) => {
    if (!pendingUpdate) return;
    updatePolicySetting(pendingUpdate.setting.id, pendingUpdate.nextValue, reason);
    setBanner(
      `Updated "${pendingUpdate.setting.name}" to v${pendingUpdate.setting.version + 1} (audit logged).`
    );
    setPendingUpdate(null);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        breadcrumbs={[{ label: 'Operations', href: '/admin' }, { label: 'Marketplace Settings' }]}
        title="Marketplace settings"
        subtitle="Versioned governance policies. Updates apply prospectively only and never rewrite historical RFQs or orders."
      />

      {banner && (
        <div role="status" className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl px-4 py-3 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" /> {banner}
        </div>
      )}

      <SectionCard
        title="Policy configuration"
        subtitle="Changes require a written audit reason and increment the policy version."
      >
        <div className="divide-y divide-slate-100">
          {policySettings.map((setting) => {
            const currentInput = draftValues[setting.id] ?? setting.value;
            return (
              <div key={setting.id} className="py-4 first:pt-0 last:pb-0 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Sliders className="w-4 h-4 text-[#4FAAA7]" />
                    <span className="text-sm font-bold text-[#001237]">{setting.name}</span>
                    <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                      v{setting.version}
                    </span>
                    {setting.pendingDecision && (
                      <StatusBadge label="Pending Stakeholder Decision" tone="warning" />
                    )}
                  </div>
                  <span className="text-[11px] text-slate-400">
                    Updated {formatWatDate(setting.updatedAt)} by {setting.updatedBy}
                  </span>
                </div>

                <p className="text-xs text-slate-500">Allowed values: {setting.allowedValues}</p>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <input
                    type="text"
                    value={currentInput}
                    onChange={(e) =>
                      setDraftValues((prev) => ({ ...prev, [setting.id]: e.target.value }))
                    }
                    className="flex-1 px-3.5 py-2 text-xs bg-[#F6F8FB] border border-slate-200 rounded-xl text-[#001237]"
                  />
                  <button
                    type="button"
                    disabled={currentInput.trim() === setting.value}
                    onClick={() =>
                      setPendingUpdate({ setting, nextValue: currentInput.trim() })
                    }
                    className="px-4 py-2 rounded-xl bg-[#001237] disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-bold hover:bg-[#18243D] shrink-0"
                  >
                    Save Policy Version
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </SectionCard>

      <ConfirmActionModal
        open={Boolean(pendingUpdate)}
        title="Confirm Policy Version Update"
        description={
          pendingUpdate
            ? `Update "${pendingUpdate.setting.name}" to "${pendingUpdate.nextValue}" (v${pendingUpdate.setting.version + 1})? Applies prospectively only.`
            : ''
        }
        confirmLabel="Publish New Policy Version"
        requireReason
        onConfirm={handleConfirm}
        onClose={() => setPendingUpdate(null)}
      />
    </div>
  );
}

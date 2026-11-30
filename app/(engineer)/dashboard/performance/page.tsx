import React from 'react';
import { getCurrentUser, getServerPerformance } from '@/lib/auth/session';
import { DEMO_USERS } from '@/lib/mock-data/fixtures';
import { PerformanceDashboard } from '@/app/(engineer)/components/PerformanceDashboard';

export const metadata = {
  title: 'Key Metrics & Performance Assessment | Civora Control Plane',
};

export default async function PerformancePage() {
  const user = (await getCurrentUser()) || DEMO_USERS.project_engineer;
  const { assessments, policy } = await getServerPerformance();

  return (
    <PerformanceDashboard
      user={user}
      initialAssessments={assessments}
      initialPolicy={policy}
    />
  );
}

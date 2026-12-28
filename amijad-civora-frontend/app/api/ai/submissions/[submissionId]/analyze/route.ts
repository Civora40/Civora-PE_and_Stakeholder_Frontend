import { NextRequest, NextResponse } from 'next/server';
import { fetchBackend } from '@/lib/api/backend-client';
import { getSessionData } from '@/lib/auth/session';

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ submissionId: string }> }
) {
  const session = await getSessionData();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { submissionId } = await params;

  if (session.accessToken) {
    const backendRes = await fetchBackend<any>(`/ai/submissions/${submissionId}/analyze/`, {
      method: 'POST',
      accessToken: session.accessToken,
      timeoutMs: 35000,
    });
    if (backendRes.ok && backendRes.data) {
      return NextResponse.json({ success: true, data: backendRes.data });
    }
    return NextResponse.json(
      {
        error:
          backendRes.error?.message ||
          backendRes.message ||
          'Failed to analyze field submission.',
      },
      { status: backendRes.status || 500 }
    );
  }

  return NextResponse.json({ error: 'Session token required' }, { status: 401 });
}

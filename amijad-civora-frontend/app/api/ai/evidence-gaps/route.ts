import { NextRequest, NextResponse } from 'next/server';
import { fetchBackend } from '@/lib/api/backend-client';
import { getSessionData } from '@/lib/auth/session';

export async function POST(req: NextRequest) {
  const session = await getSessionData();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));

  if (session.accessToken) {
    const backendRes = await fetchBackend<any>('/ai/evidence-gaps/', {
      method: 'POST',
      accessToken: session.accessToken,
      body,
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
          'Failed to run evidence gap audit.',
      },
      { status: backendRes.status || 500 }
    );
  }

  return NextResponse.json({ error: 'Session token required' }, { status: 401 });
}

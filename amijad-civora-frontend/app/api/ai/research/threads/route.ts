import { NextRequest, NextResponse } from 'next/server';
import { fetchBackend } from '@/lib/api/backend-client';
import { getSessionData } from '@/lib/auth/session';

export async function GET(req: NextRequest) {
  const session = await getSessionData();
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const projectId = req.nextUrl.searchParams.get('projectId');
  const queryStr = projectId ? `?projectId=${encodeURIComponent(projectId)}` : '';

  if (session.accessToken) {
    const backendRes = await fetchBackend<any>(`/ai/research/threads/${queryStr}`, {
      method: 'GET',
      accessToken: session.accessToken,
    });
    if (backendRes.ok && backendRes.data) {
      return NextResponse.json({ success: true, data: backendRes.data });
    }
    return NextResponse.json(
      { error: backendRes.error?.message || 'Failed to load AI research threads.' },
      { status: backendRes.status || 500 }
    );
  }

  return NextResponse.json({ error: 'Session token required' }, { status: 401 });
}

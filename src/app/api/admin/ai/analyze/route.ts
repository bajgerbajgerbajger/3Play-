import { NextResponse } from 'next/server';
import { assertAdmin } from '@/lib/adminAuth';
import { analyzeContentForHighlights } from '@/lib/aiEngine';

export async function POST(req: Request) {
  try {
    const unauthorized = await assertAdmin();
    if (unauthorized) {
      return unauthorized;
    }

    const { contentId, type } = await req.json();

    if (!contentId || !type) {
      return new NextResponse('Missing contentId or type', { status: 400 });
    }

    if (type !== 'movie' && type !== 'episode') {
      return new NextResponse('Invalid content type', { status: 400 });
    }

    const highlights = await analyzeContentForHighlights(contentId, type);

    return NextResponse.json({ highlights });
  } catch (error) {
    console.error('[AI_ANALYZE_POST]', error);
    return new NextResponse('Internal Error', { status: 500 });
  }
}

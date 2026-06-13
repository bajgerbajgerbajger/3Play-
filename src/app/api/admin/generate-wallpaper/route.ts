import { NextResponse } from 'next/server';
import { assertAdmin } from '@/lib/adminAuth';

const IMAGE_API_BASE = 'https://coreva-normal.trae.ai/api/ide/v1/text_to_image';

type GenerateWallpaperBody = {
  title?: string;
  genre?: string;
  type?: 'movie' | 'series';
  field?: 'posterUrl' | 'backdropUrl';
  mode?: 'prompt' | 'screenshot';
};

function buildPrompt({
  title,
  genre,
  type,
  field,
  mode,
}: Required<Pick<GenerateWallpaperBody, 'title' | 'genre' | 'type' | 'field' | 'mode'>>) {
  const aspectInstruction =
    field === 'posterUrl'
      ? 'vertical premium poster composition, centered focal subject, cinematic negative space, polished theatrical key art'
      : 'ultra-wide cinematic backdrop composition, environmental storytelling, layered depth, dramatic horizon line';

  const modeInstruction =
    mode === 'screenshot'
      ? 'inspired by a dramatic scene frame from the uploaded media, but rendered as original premium key art'
      : 'original premium concept art for a streaming platform release';

  return [
    `${title}, ${type === 'movie' ? 'feature film' : 'prestige streaming series'} promotional artwork`,
    genre ? `${genre} tone and motifs` : 'genre-rich cinematic mood',
    modeInstruction,
    aspectInstruction,
    'photorealistic, richly lit, premium studio finish, no text, no logos, no watermarks, no borders',
  ].join(', ');
}

export async function POST(req: Request) {
  try {
    const unauthorized = await assertAdmin();
    if (unauthorized) {
      return unauthorized;
    }

    const body = (await req.json()) as GenerateWallpaperBody;
    const title = body.title?.trim();
    const type = body.type === 'series' ? 'series' : 'movie';
    const field = body.field === 'backdropUrl' ? 'backdropUrl' : 'posterUrl';
    const mode = body.mode === 'screenshot' ? 'screenshot' : 'prompt';

    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    const prompt = buildPrompt({
      title,
      genre: body.genre?.trim() || '',
      type,
      field,
      mode,
    });

    const imageSize = field === 'posterUrl' ? 'portrait_4_3' : 'landscape_16_9';
    const url = `${IMAGE_API_BASE}?prompt=${encodeURIComponent(prompt)}&image_size=${imageSize}`;

    return NextResponse.json({
      url,
      prompt,
      imageSize,
      screenshotUrl: null,
    });
  } catch (error) {
    console.error('[GENERATE_WALLPAPER_POST]', error);
    return NextResponse.json({ error: 'Failed to generate artwork' }, { status: 500 });
  }
}

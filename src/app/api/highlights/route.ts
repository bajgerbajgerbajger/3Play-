import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

type HighlightResult = Awaited<ReturnType<typeof db.highlight.findMany>>[number];

type FormattedHighlight = {
  id: string;
  title: string;
  description: string | null;
  startTime: number;
  endTime: number;
  videoUrl: string;
  backdropUrl: string | null;
  watchHref: string;
  detailsHref: string;
};

export async function GET() {
  try {
    const highlights = await db.highlight.findMany({
      take: 20,
      orderBy: { score: 'desc' },
      include: {
        movie: {
          select: {
            slug: true,
            title: true,
            videoUrl: true,
            backdropUrl: true,
          }
        },
        episode: {
          include: {
            season: {
              include: {
                series: {
                  select: {
                    slug: true,
                    title: true,
                    backdropUrl: true,
                  }
                }
              }
            }
          }
        }
      }
    });

    // Format for the frontend
    const formatted = (highlights as HighlightResult[])
      .map((h): FormattedHighlight | null => {
        const title = h.movie?.title ?? h.episode?.season.series.title ?? 'Unknown';
        const videoUrl = h.movie?.videoUrl ?? h.episode?.videoUrl ?? null;
        if (!videoUrl) return null;

        const backdropUrl = h.movie?.backdropUrl ?? h.episode?.season.series.backdropUrl ?? null;
        const watchHref = h.movie
          ? `/watch/${h.movie.slug}`
          : h.episode
            ? `/watch/${h.episode.season.series.slug}/${h.episode.id}`
            : null;
        const detailsHref = h.movie
          ? `/movies/${h.movie.slug}`
          : h.episode
            ? `/series/${h.episode.season.series.slug}`
            : null;
        if (!watchHref || !detailsHref) return null;

        return {
          id: h.id,
          title,
          description: h.description,
          startTime: h.startTime,
          endTime: h.endTime,
          videoUrl,
          backdropUrl,
          watchHref,
          detailsHref,
        };
      })
      .filter((h): h is FormattedHighlight => h !== null);

    return NextResponse.json(formatted satisfies FormattedHighlight[]);
  } catch (error) {
    console.error('[HIGHLIGHTS_GET]', error);
    return new NextResponse('Internal Error', { status: 500 });
  }
}

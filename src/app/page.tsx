import { MainLayout } from '@/components/layout/MainLayout';
import { Logo } from '@/components/ui/Logo';
import { HeroBanner } from '@/components/video/HeroBanner';
import { AIHighlightBanner } from '@/components/video/AIHighlightBanner';
import { ContentRow } from '@/components/video/ContentRow';
import { db } from '@/lib/db';
import Image from 'next/image';
import Link from 'next/link';

async function getHomePageData() {
  try {
    const [highlights, featured, newlyAdded, trending, popularMovies, popularSeries, topRated] = await Promise.all([
      // AI Highlights
      db.highlight.count().catch(() => 0),
      // Featured content (for hero banner)
      db.movie.findMany({
        where: { isPublished: true },
        orderBy: { viewCount: 'desc' },
        take: 5,
        include: { genres: true, cast: true, crew: true },
      }).catch(() => []),
      // Newly Added (Sorted by database creation time)
      db.movie.findMany({
        where: { isPublished: true },
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: { genres: true, cast: true, crew: true },
      }).catch(() => []),
      // Trending
      db.movie.findMany({
        where: { isPublished: true },
        orderBy: { viewCount: 'desc' },
        take: 10,
        include: { genres: true, cast: true, crew: true },
      }).catch(() => []),
      // Popular Movies
      db.movie.findMany({
        where: { isPublished: true },
        orderBy: { viewCount: 'desc' },
        take: 10,
        include: { genres: true, cast: true, crew: true },
      }).catch(() => []),
      // Popular Series
      db.series.findMany({
        where: { isPublished: true },
        orderBy: { viewCount: 'desc' },
        take: 10,
        include: { genres: true, cast: true, seasons: { include: { episodes: true } } },
      }).catch(() => []),
      // Top Rated
      db.movie.findMany({
        where: { isPublished: true, averageRating: { gte: 7 } },
        orderBy: { averageRating: 'desc' },
        take: 10,
        include: { genres: true, cast: true, crew: true },
      }).catch(() => []),
    ]);

    return {
      hasHighlights: highlights > 0,
      featured,
      newlyAdded,
      trending,
      popularMovies,
      popularSeries,
      topRated,
    };
  } catch (error) {
    console.error('Failed to fetch home page data:', error);
    return {
      hasHighlights: false,
      featured: [],
      newlyAdded: [],
      trending: [],
      popularMovies: [],
      popularSeries: [],
      topRated: [],
      error: 'Database connection failed. Please check your database status.'
    };
  }
}

export default async function HomePage() {
  const data = await getHomePageData();

  if ('error' in data) {
    return (
      <MainLayout>
        <div className="min-h-[80vh] flex items-center justify-center p-6 text-center">
          <div className="max-w-md space-y-4">
            <h2 className="text-2xl font-bold text-white tracking-tight">3Play Infrastructure Offline</h2>
            <p className="text-zinc-400">
              Systém nemůže navázat spojení s centrální databází. Zkontrolujte stav XAMPP (MySQL) a konfiguraci sítě.
            </p>
            <div className="bg-zinc-900/50 p-4 rounded-lg border border-zinc-800 text-left">
              <p className="text-sm font-semibold text-zinc-300 mb-2 underline decoration-red-600 underline-offset-4">Diagnostické kroky:</p>
              <ul className="text-xs text-zinc-500 list-disc list-inside space-y-1">
                <li>Ujistěte se, že MySQL v XAMPP Control Panelu svítí zeleně</li>
                <li>Zkontrolujte, zda port 3306 není blokován firewallem</li>
                <li>Ověřte <code className="bg-black px-1 rounded text-zinc-300">DATABASE_URL</code> v souboru <code className="bg-black px-1 rounded text-zinc-300">.env</code></li>
                <li>Restartujte 3Play Manager</li>
              </ul>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  const spotlightScenes = [...data.featured, ...data.newlyAdded].slice(0, 4);
  const totalTitles = data.popularMovies.length + data.popularSeries.length;
  const totalHighlights = [data.newlyAdded.length, data.trending.length, data.topRated.length]
    .filter(Boolean)
    .length;
  const hasLibraryContent = totalTitles > 0 || spotlightScenes.length > 0 || data.featured.length > 0;

  return (
    <MainLayout>
      <div className="pb-8 space-y-12" suppressHydrationWarning>
        {/* Banner Section */}
        {data.hasHighlights ? (
          <AIHighlightBanner />
        ) : data.featured.length > 0 ? (
          <HeroBanner items={data.featured} />
        ) : (
          <div className="relative overflow-hidden border-b border-white/5 bg-black px-4 pb-16 pt-24 sm:px-6 lg:px-8 xl:px-12">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(220,38,38,0.18),transparent_32%),linear-gradient(180deg,#090909,#000000)]" />
            <div className="relative mx-auto max-w-[1920px]">
              <div className="red-cinema-panel max-w-4xl rounded-[36px] p-8 sm:p-10 lg:p-12">
                <Logo className="scale-110 origin-left" />
                <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.36em] text-red-400">Library Setup</p>
                <h1 className="mt-3 text-4xl font-black tracking-tight text-white sm:text-5xl">
                  Your homepage is ready for uploaded movies and series.
                </h1>
                <p className="mt-4 max-w-2xl text-base leading-7 text-zinc-300">
                  Publish content to unlock hero banners, movie scenes, trending rows, and richer recommendations across the app.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    href="/browse"
                    className="inline-flex h-12 items-center rounded-xl border border-red-500/60 bg-gradient-to-r from-red-700 via-red-600 to-red-500 px-5 text-sm font-semibold text-white shadow-[0_12px_32px_rgba(220,38,38,0.28)] transition hover:-translate-y-0.5"
                  >
                    Browse Library
                  </Link>
                  <Link
                    href="/status"
                    className="inline-flex h-12 items-center rounded-xl border border-white/10 bg-black/50 px-5 text-sm font-semibold text-zinc-100 transition hover:border-red-500/50 hover:bg-zinc-950"
                  >
                    Check System Status
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className={data.hasHighlights ? 'px-4 sm:px-6 lg:px-8 xl:px-12' : 'relative z-10 -mt-28 px-4 sm:px-6 lg:px-8 xl:px-12'} suppressHydrationWarning>
          <section className="red-cinema-panel relative overflow-hidden rounded-[32px] p-6 sm:p-8 lg:p-10" suppressHydrationWarning>
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-red-500/70 to-transparent" />
            <div className="grid gap-8 xl:grid-cols-[1.2fr_0.8fr]" suppressHydrationWarning>
              <div className="space-y-6" suppressHydrationWarning>
                <Logo className="scale-110 origin-left" />
                <div className="space-y-4" suppressHydrationWarning>
                  <p className="text-[11px] font-bold uppercase tracking-[0.36em] text-red-400">Fresh Red Black Experience</p>
                  <h2 className="max-w-3xl text-3xl font-black tracking-tight text-white sm:text-4xl xl:text-5xl">
                    Watch uploaded movies in a sharper red-and-black streaming layout.
                  </h2>
                  <p className="max-w-2xl text-sm leading-7 text-zinc-300 sm:text-base">
                    The home screen now focuses on your movie scenes, stronger branding, clearer buttons, and fast access to browsing, streaming, and watchlist actions.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3" suppressHydrationWarning>
                  <Link
                    href="/movies"
                    className="inline-flex h-12 items-center rounded-xl border border-red-500/60 bg-gradient-to-r from-red-700 via-red-600 to-red-500 px-5 text-sm font-semibold text-white shadow-[0_12px_32px_rgba(220,38,38,0.28)] transition hover:-translate-y-0.5"
                  >
                    Explore Movies
                  </Link>
                  <Link
                    href="/browse"
                    className="inline-flex h-12 items-center rounded-xl border border-white/10 bg-black/50 px-5 text-sm font-semibold text-zinc-100 transition hover:border-red-500/50 hover:bg-zinc-950"
                  >
                    Browse Library
                  </Link>
                </div>
                <div className="grid gap-3 sm:grid-cols-3" suppressHydrationWarning>
                  <div className="red-cinema-card rounded-2xl p-4">
                    <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">Library</p>
                    <p className="mt-2 text-3xl font-black text-white">{totalTitles}</p>
                    <p className="mt-1 text-sm text-zinc-400">Featured movies and series ready on home.</p>
                  </div>
                  <div className="red-cinema-card rounded-2xl p-4">
                    <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">Scenes</p>
                    <p className="mt-2 text-3xl font-black text-white">{spotlightScenes.length}</p>
                    <p className="mt-1 text-sm text-zinc-400">Large visual panels from uploaded content.</p>
                  </div>
                  <div className="red-cinema-card rounded-2xl p-4">
                    <p className="text-[11px] uppercase tracking-[0.28em] text-zinc-500">Rows Live</p>
                    <p className="mt-2 text-3xl font-black text-white">{totalHighlights}</p>
                    <p className="mt-1 text-sm text-zinc-400">Freshly organized homepage collections.</p>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2" suppressHydrationWarning>
                {spotlightScenes.length > 0 ? (
                  spotlightScenes.map((item, index) => (
                    <Link
                      key={`${item.id}-${index}`}
                      href={`/${'seasons' in item ? 'series' : 'movies'}/${item.slug}`}
                      className={index === 0 ? 'group relative min-h-[280px] overflow-hidden rounded-[28px] border border-red-500/20 sm:col-span-2' : 'group relative min-h-[220px] overflow-hidden rounded-[24px] border border-white/10'}
                      suppressHydrationWarning
                    >
                      {(item.backdropUrl || item.posterUrl) ? (
                        <Image
                          src={item.backdropUrl || item.posterUrl || ''}
                          alt={item.title}
                          fill
                          className="object-cover transition duration-700 group-hover:scale-105"
                          sizes="(max-width: 1024px) 100vw, 50vw"
                        />
                      ) : (
                        <div className="absolute inset-0 bg-zinc-900" />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
                      <div className="absolute left-0 right-0 top-0 h-28 bg-gradient-to-b from-red-900/25 to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 p-5">
                        <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-red-400">
                          {index === 0 ? 'Main Scene' : 'Home Scene'}
                        </p>
                        <h3 className="mt-2 text-xl font-black text-white">{item.title}</h3>
                        <p className="mt-2 line-clamp-2 max-w-lg text-sm text-zinc-300">{item.description}</p>
                      </div>
                    </Link>
                  ))
                ) : (
                  <div className="red-cinema-card rounded-[28px] p-6 sm:col-span-2">
                    <p className="text-[11px] font-bold uppercase tracking-[0.32em] text-red-400">No Scenes Yet</p>
                    <h3 className="mt-3 text-2xl font-black text-white">Published movie scenes will appear here automatically.</h3>
                    <p className="mt-3 max-w-2xl text-sm leading-7 text-zinc-400">
                      Once published content is available, this section will spotlight large backdrop art and make the homepage feel fully cinematic.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* Content Rows */}
        <div className="space-y-6 px-4 pb-12 sm:px-6 lg:px-8 xl:px-12" suppressHydrationWarning>
          {!hasLibraryContent ? (
            <section className="red-cinema-card rounded-[28px] p-8 text-center">
              <h2 className="text-2xl font-black text-white">No published titles yet</h2>
              <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-zinc-400">
                The app is working, but the homepage collections stay empty until movies or series are published in the library.
              </p>
            </section>
          ) : null}
          <ContentRow
            title="Newly Added"
            items={data.newlyAdded}
          />

          <ContentRow
            title="Trending Now"
            items={data.trending}
          />

          <ContentRow
            title="Popular Movies"
            items={data.popularMovies}
          />

          <ContentRow
            title="Popular Series"
            items={data.popularSeries}
          />

          <ContentRow
            title="Top Rated"
            items={data.topRated}
            variant="portrait"
          />
        </div>
      </div>
    </MainLayout>
  );
}

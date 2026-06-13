'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Play, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Movie, Series } from '@/types';
import { cn } from '@/lib/utils';

interface HeroBannerProps {
  items: (Movie | Series)[];
}

export function HeroBanner({ items }: HeroBannerProps) {
  const { data: session } = useSession();
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % items.length);
    setIsLoading(true);
  }, [items.length]);

  useEffect(() => {
    if (items.length === 0) return;
    
    const timer = setInterval(goToNext, 20000); // More time per slide

    return () => clearInterval(timer);
  }, [items.length, goToNext]);

  const currentItem = items[currentIndex];
  if (!currentItem) return null;

  const handleAddToQueue = () => {
    const item = items[currentIndex];
    if (!item) return;

    const isSeriesItem = 'seasons' in item;
    const firstEpisodeId = isSeriesItem ? (item as Series).seasons?.[0]?.episodes?.[0]?.id : undefined;
    const callbackUrl = firstEpisodeId ? `/watch/${item.slug}/${firstEpisodeId}` : `/watch/${item.slug}`;

    if (!session?.user) {
      router.push(`/auth/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
      return;
    }

    router.push(callbackUrl);
  };

  return (
    <div className="relative h-[88vh] min-h-[720px] w-full overflow-hidden border-b border-white/5 bg-black">
      {/* Background with Grid/Scanlines */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(220,38,38,0.3),transparent_30%),linear-gradient(180deg,rgba(0,0,0,0.2),rgba(0,0,0,0.75))]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.2)_50%),linear-gradient(90deg,rgba(255,0,0,0.05),rgba(255,255,255,0.015),rgba(255,0,0,0.05))] bg-[length:100%_4px,3px_100%] opacity-30 z-10 pointer-events-none" />
        <div className="absolute inset-0 bg-[url('/grid.svg')] bg-repeat opacity-[0.06]" />
        
        {items[currentIndex] && (
          <Image
            src={items[currentIndex].backdropUrl || items[currentIndex].posterUrl || ''}
            alt="Hero"
            fill
            className={cn(
              "object-cover transition-all duration-1000",
              isLoading ? "opacity-0 scale-110" : "opacity-60 scale-100"
            )}
            priority
            onLoad={() => setIsLoading(false)}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/45 to-transparent" />
      </div>

      {/* Infrastructure UI Overlay */}
      <div className="absolute inset-0 z-20 flex flex-col justify-center px-4 sm:px-8 lg:px-16">
        <div className="red-cinema-panel max-w-3xl rounded-[32px] p-6 sm:p-8 lg:p-10">
          <div className="flex items-center gap-3 animate-in fade-in slide-in-from-left duration-700">
            <div className="h-[2px] w-12 bg-red-500 shadow-[0_0_10px_rgba(220,38,38,0.8)]" />
            <span className="text-xs font-mono font-bold uppercase tracking-[0.3em] text-red-400">
              Featured Premiere // Slot {currentIndex + 1}
            </span>
          </div>

          <h1 className="text-5xl font-black uppercase leading-[0.9] tracking-tighter text-white animate-in fade-in slide-in-from-left duration-1000 delay-100 md:text-7xl">
            {items[currentIndex]?.title}
          </h1>

          <p className="max-w-2xl text-lg font-medium text-zinc-300 line-clamp-3 animate-in fade-in slide-in-from-left duration-1000 delay-200">
            {items[currentIndex]?.description}
          </p>

          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-zinc-300">
            {'releaseYear' in currentItem && currentItem.releaseYear ? <span>{currentItem.releaseYear}</span> : null}
            {'startYear' in currentItem && currentItem.startYear ? <span>{currentItem.startYear}</span> : null}
            <span className="text-red-400">Red Black Edition</span>
            {currentItem.rating ? <span className="rounded-full border border-red-500/30 bg-red-500/10 px-3 py-1 text-red-100">{currentItem.rating}</span> : null}
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-4 animate-in fade-in slide-in-from-top duration-1000 delay-300">
            <Button 
              size="lg" 
              className="h-14 px-8 text-white font-black uppercase tracking-widest"
              asChild
            >
              <Link href={`/${'seasons' in items[currentIndex] ? 'series' : 'movies'}/${items[currentIndex].slug}`}>
                <Play className="mr-2 h-5 w-5 fill-current" /> Watch Now
              </Link>
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              className="h-14 px-8 font-bold uppercase tracking-widest"
              onClick={handleAddToQueue}
            >
              <Plus className="mr-2 h-5 w-5" /> Add to Watchlist
            </Button>
          </div>
        </div>
      </div>

      {/* Terminal-like Status Info */}
      <div className="absolute bottom-8 right-8 z-30 hidden rounded-2xl border border-white/10 bg-black/55 px-5 py-4 font-mono text-[10px] text-zinc-400 shadow-2xl backdrop-blur-md lg:block">
        <p>STREAM STATUS: READY</p>
        <p>SCENES INDEXED: {items.length}</p>
        <p>UPTIME: {Math.floor(process.uptime())}s</p>
        <p>THEME: RED / BLACK</p>
      </div>
    </div>
  );
}

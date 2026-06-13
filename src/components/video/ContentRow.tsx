'use client';

import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { VideoCard } from './VideoCard';
import { Movie, Series } from '@/types';

interface ContentRowProps {
  title: string;
  items: (Movie | Series)[];
  variant?: 'default' | 'portrait';
  showProgress?: boolean;
}

export function ContentRow({ title, items, variant = 'default', showProgress }: ContentRowProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const scrollAmount = direction === 'left' ? -container.offsetWidth * 0.8 : container.offsetWidth * 0.8;
    container.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  };

  if (!items.length) return null;

  return (
    <div className="relative group z-0 overflow-visible py-10 first:border-t-0 hover:z-10" suppressHydrationWarning>
      <div className="mb-6 flex items-center justify-between px-4 sm:px-6 lg:px-8" suppressHydrationWarning>
        <div className="flex items-center gap-4">
          <div className="h-9 w-1.5 rounded-full bg-red-600 shadow-[0_0_15px_rgba(220,38,38,0.5)]" />
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-red-400">Home Collection</p>
            <h2 className="text-2xl font-black uppercase tracking-tight text-white">{title}</h2>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className="hidden sm:block text-[10px] font-mono uppercase tracking-widest text-zinc-600">
            Stream Ready
          </span>
          <Button variant="outline" className="h-9 px-4 text-[10px] font-black uppercase tracking-[0.2em] text-zinc-200">
            View All
          </Button>
        </div>
      </div>

      <div className="relative px-4 sm:px-6 lg:px-8" suppressHydrationWarning>
        {/* Left Arrow */}
        <button
          onClick={() => scroll('left')}
          className="group/arrow absolute bottom-0 left-0 top-0 z-20 flex w-16 items-center justify-center bg-gradient-to-r from-black via-black/85 to-transparent text-white opacity-0 transition-all hover:w-24 group-hover:opacity-100"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-zinc-800 bg-black/60 transition-colors group-hover/arrow:border-red-600/50">
            <ChevronLeft className="h-6 w-6 group-hover/arrow:scale-110 transition-transform" />
          </div>
        </button>

        {/* Scroll Container */}
        <div
          ref={scrollContainerRef}
          className="flex gap-5 overflow-x-auto py-8 -my-8 [scrollbar-width:none] [-ms-overflow-style:none] sm:gap-7 [&::-webkit-scrollbar]:hidden"
          suppressHydrationWarning
        >
          {items.map((item, index) => (
            <div
              key={item.id}
              className={`flex-shrink-0 transition-transform duration-500 hover:scale-[1.02] relative ${
                variant === 'portrait' ? 'w-44 sm:w-52 lg:w-60' : 'w-72 sm:w-80 lg:w-96'
              }`}
              suppressHydrationWarning
            >
              <div className="absolute -top-4 -left-2 z-10 font-mono text-[10px] text-zinc-700 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
                SEG_{index + 1}
              </div>
              <VideoCard
                content={item}
                variant={variant}
                showProgress={showProgress}
              />
            </div>
          ))}
        </div>

        {/* Right Arrow */}
        <button
          onClick={() => scroll('right')}
          className="group/arrow absolute bottom-0 right-0 top-0 z-20 flex w-16 items-center justify-center bg-gradient-to-l from-black via-black/85 to-transparent text-white opacity-0 transition-all hover:w-24 group-hover:opacity-100"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-zinc-800 bg-black/60 transition-colors group-hover/arrow:border-red-600/50">
            <ChevronRight className="h-6 w-6 group-hover/arrow:scale-110 transition-transform" />
          </div>
        </button>
      </div>
    </div>
  );
}

import { Navbar } from './Navbar';
  import { Sidebar } from './Sidebar';
  import { BottomNav } from './BottomNav';
  
  interface MainLayoutProps {
    children: React.ReactNode;
  }
  
  export function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="min-h-screen bg-black text-zinc-100 flex flex-col overflow-x-hidden relative" suppressHydrationWarning>
      {/* Global Infrastructure Effects */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(220,38,38,0.22),transparent_28%),linear-gradient(180deg,rgba(10,10,10,0.94),rgba(0,0,0,1))]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.22)_50%),linear-gradient(90deg,rgba(255,0,0,0.04),rgba(255,255,255,0.01),rgba(255,0,0,0.04))] bg-[length:100%_4px,3px_100%] opacity-20" />
        <div className="absolute inset-0 infra-grid opacity-25" />
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-red-950/20 to-transparent" />
        <div className="scanline" />
      </div>

      <Navbar />
      <div className="flex flex-1 pt-16 sm:pt-20 relative z-10" suppressHydrationWarning>
        {/* Sidebar - Fixed width on large screens */}
        <div className="hidden lg:block w-72 shrink-0 h-[calc(100vh-5rem)] sticky top-20 overflow-y-auto border-r border-white/5 bg-black/55 backdrop-blur-xl" suppressHydrationWarning>
          <Sidebar />
        </div>
        
        {/* Main Content - Flexible width */}
        <main className="flex-1 min-w-0 w-full overflow-hidden relative" suppressHydrationWarning>
          <div className="max-w-[1920px] mx-auto" suppressHydrationWarning>
            {children}
          </div>
        </main>
      </div>
      <BottomNav />
    </div>
  );
}

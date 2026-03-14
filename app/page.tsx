'use client';

import dynamic from 'next/dynamic';

const BoxingGame = dynamic(() => import('@/components/BoxingGame'), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="text-white font-mono text-sm animate-pulse uppercase tracking-widest">
        Loading Training Module...
      </div>
    </div>
  ),
});

export default function Page() {
  return (
    <main className="min-h-screen bg-black">
      <BoxingGame />
    </main>
  );
}

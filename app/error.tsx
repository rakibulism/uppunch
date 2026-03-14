'use client';

import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4 text-center">
      <h2 className="text-3xl font-black text-white uppercase italic mb-4">Something went wrong!</h2>
      <p className="text-zinc-400 mb-8 max-w-md">{error.message || 'An unexpected error occurred during your training session.'}</p>
      <button
        onClick={() => reset()}
        className="px-8 py-3 bg-red-600 text-white font-black uppercase tracking-widest rounded-full hover:bg-red-700 transition-colors"
      >
        Try again
      </button>
    </div>
  );
}

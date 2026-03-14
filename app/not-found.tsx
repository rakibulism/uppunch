import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4 text-center">
      <h2 className="text-3xl font-black text-white uppercase italic mb-4">404 - Out of Bounds</h2>
      <p className="text-zinc-400 mb-8">The page you are looking for does not exist in this ring.</p>
      <Link
        href="/"
        className="px-8 py-3 bg-white text-black font-black uppercase tracking-widest rounded-full hover:bg-zinc-200 transition-colors"
      >
        Back to Training
      </Link>
    </div>
  );
}

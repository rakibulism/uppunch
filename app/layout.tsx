import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Iron Fist Boxing Trainer',
  description: 'A virtual boxing practice game using hand tracking.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

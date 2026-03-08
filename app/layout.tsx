import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import AnimatedBackground from '@/components/AnimatedBackground';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Aaryaman Singh | MERN Stack Developer',
  description: 'Portfolio of Aaryaman Singh, a results-oriented MERN Stack Developer.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body className={`${inter.className} relative min-h-screen text-slate-200 antialiased overflow-x-hidden`}>
        <AnimatedBackground />
        {children}
      </body>
    </html>
  );
}
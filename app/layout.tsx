import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import AnimatedBackground from '@/components/AnimatedBackground';

const inter = Inter({ subsets: ['latin'] });

const siteTitle = 'Aaryaman Singh | Full Stack Developer';
const siteDescription =
  'Portfolio of Aaryaman Singh, a Full Stack Developer building production applications and AI-driven automation with React.js, Node.js and LLMs.';

export const metadata: Metadata = {
  // Set NEXT_PUBLIC_SITE_URL to the live URL so link previews use absolute image URLs.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  title: siteTitle,
  description: siteDescription,
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: siteTitle,
    description: siteDescription,
  },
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
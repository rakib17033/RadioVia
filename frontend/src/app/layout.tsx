import type { Metadata } from 'next';
import { Geist } from 'next/font/google';
import './globals.css';

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' });

export const metadata: Metadata = {
  title: '404: Project Not Found',
  description: 'Task management & Image annotation',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={geist.variable}>
      <body className="bg-slate-900 text-slate-50 min-h-screen antialiased font-[family-name:var(--font-geist)]">
        {children}
      </body>
    </html>
  );
}

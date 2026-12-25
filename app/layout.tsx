import type { Metadata, Viewport } from 'next';
import { Cairo } from 'next/font/google';
import './globals.css';
import Navbar from '../components/layout/Navbar';
import BottomNav from '../components/layout/BottomNav';
import Footer from '../components/layout/Footer';

const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-cairo',
});

export const metadata: Metadata = {
  title: {
    default: 'مجلس أجوة الثقافي',
    template: '%s | مجلس أجوة الثقافي',
  },
  description: 'منصة مجلس أجوة الثقافي: فعاليات ومسابقات ومواهب ومكتبة وأرشيف.',
  applicationName: 'مجلس أجوة الثقافي',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#0e3b34' },
    { media: '(prefers-color-scheme: dark)', color: '#0a1614' },
  ],
};

// يُطبَّق قبل الرسم الأول لمنع وميض الوضع الخاطئ
const themeInitScript = `(function(){try{var s=localStorage.getItem('ajwa-theme');var d=s==='dark'||(!s&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d){document.documentElement.setAttribute('data-theme','dark');}}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl" className={cairo.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="site-body">
        <a href="#main-content" className="skip-link">
          تخطي إلى المحتوى
        </a>
        <Navbar />
        <main id="main-content" className="site-main">
          {children}
        </main>
        <Footer />
        <BottomNav />
      </body>
    </html>
  );
}

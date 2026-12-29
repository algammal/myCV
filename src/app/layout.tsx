import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/overpass/wght.css';
import '@fontsource-variable/cairo/wght.css';
import '@/styles/base.css';

const title = 'Ahmed Al-Gammal, lead front-end developer';
const description = 'Drive through the career of Ahmed Nader Al-Gammal, a lead front-end developer in Cairo: IBM, TPAY, fifteen enterprise builds, Axis Transfer and his own browser games.';
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const metadata: Metadata = {
  metadataBase: new URL(host ? `https://${host}` : 'http://localhost:3000'),
  title: { default: title, template: '%s, Ahmed Al-Gammal' },
  description,
  keywords: ['Front-end developer', 'React', 'Vue', 'Next.js', 'Lead developer', 'Cairo', 'Egypt'],
  authors: [{ name: 'Ahmed Nader Al-Gammal' }],
  openGraph: { title, description, type: 'website' },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#16182b', viewportFit: 'cover' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

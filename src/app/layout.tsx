import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/archivo/wdth.css';
import '@/styles/base.css';

const title = 'Ahmed Al-Gammal, lead front-end developer';
const description = 'Ahmed Nader Al-Gammal is a lead front-end developer in Cairo: TPAY, IBM and fifteen client projects for banks, governments and global brands.';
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

export const viewport: Viewport = { themeColor: '#111214', viewportFit: 'cover' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

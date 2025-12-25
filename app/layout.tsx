import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: {
    default: 'DATAhive - 132Cr Pan India & 3B USA Database | WhatsApp Marketing Solution',
    template: '%s | DATAhive'
  },
  description: 'Unlock growth with the world\'s most accurate 4 Billion+ Global Leads. Access 132 Crore Pan India Database & 3 Billion USA B2B leads. AI-powered WhatsApp Marketing tools included.',
  keywords: [
    'Pan India Database', '132 Crore India Database', 'USA B2B Leads', 'Global Marketing Platform', 
    'WhatsApp Marketing Tool', 'B2B Lead Generation', 'India Business Data', 'USA Business Data',
    'Real Estate Database', 'Student Database', 'HNI Database', 'DATAhive', 'Data Selling Platform'
  ],
  authors: [{ name: 'DATAhive Global' }],
  creator: 'DATAhive',
  publisher: 'DATAhive',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  icons: {
    icon: '/logo.png',
    apple: '/logo.png',
  },
  openGraph: {
    title: 'DATAhive - 4 Billion+ Verified Global Leads & WhatsApp Marketing',
    description: 'Get lifetime access to 132Cr India & 3B USA Verified Databases. Scale your business with AI WhatsApp Automation.',
    url: 'https://datahive.co.in',
    siteName: 'DATAhive',
    images: [
      {
        url: '/logo.png',
        width: 1200,
        height: 630,
        alt: 'DATAhive Global Database Platform',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'DATAhive - Global Data & WhatsApp Marketing Platform',
    description: 'Access 4 Billion+ Verified Leads at just ₹239. One-time payment, lifetime access.',
    images: ['/logo.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}

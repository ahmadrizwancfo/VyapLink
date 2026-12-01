import type { Metadata, Viewport } from 'next';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
  themeColor: '#F4EFE0',
};

const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://www.vyaplink.in';

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: 'VyapLink — One link. One shop. Zero commission.',
  description:
    'Turn your Instagram bio into a fast online store in 90 seconds. Easy WhatsApp orders for Indian bakeries, salons, and boutiques. 0% commission.',
  openGraph: {
    title: 'VyapLink — One link. One shop. Zero commission.',
    description:
      'Turn your Instagram bio into a fast online store in 90 seconds. Easy WhatsApp orders, zero commission.',
    url: appUrl,
    siteName: 'VyapLink',
    images: [
      {
        url: '/og-banner.png',
        width: 1200,
        height: 630,
        alt: 'VyapLink — One link. One shop. Zero commission.',
      },
    ],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'VyapLink — One link. One shop. Zero commission.',
    description:
      'Turn your Instagram bio into a fast online store in 90 seconds. Easy WhatsApp orders, zero commission.',
    images: ['/og-banner.png'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&family=Space+Grotesk:wght@600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased bg-store-bg text-store-text min-h-dvh">
        {children}
      </body>
    </html>
  );
}

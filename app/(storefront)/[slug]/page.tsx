import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCachedStore } from '@/lib/cached-store';
import { StorefrontClient } from '@/components/storefront/StorefrontClient';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await getCachedStore(slug);

  if (!data) {
    return {
      title: 'Store Not Found — VyapLink',
      description: 'The requested store does not exist on VyapLink.',
    };
  }

  const { store } = data;
  const title = `${store.name} — Online Store`;
  const description = store.tagline || `Browse products and order directly on WhatsApp from ${store.name}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: store.logo_url
        ? [{ url: store.logo_url }]
        : [{ url: '/og-banner.png', width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: store.logo_url ? 'summary' : 'summary_large_image',
      title,
      description,
      images: [store.logo_url || '/og-banner.png'],
    },
  };
}

export default async function StorefrontPage({ params }: PageProps) {
  const { slug } = await params;
  const data = await getCachedStore(slug);

  if (!data) {
    notFound();
  }

  if (data.store.is_suspended) {
    return (
      <div className="min-h-dvh max-w-md mx-auto bg-store-bg text-store-text flex items-center justify-center p-6 text-center">
        <div className="p-6 rounded-2xl bg-store-surface border border-store-border space-y-2 shadow-sm">
          <h1 className="font-bold text-lg text-store-text">Store Currently Unavailable</h1>
          <p className="text-xs text-store-muted leading-relaxed">
            This storefront is temporarily unavailable. Please check back later.
          </p>
        </div>
      </div>
    );
  }

  return <StorefrontClient store={data.store} products={data.products} />;
}

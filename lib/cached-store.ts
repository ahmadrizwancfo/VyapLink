import { unstable_cache } from 'next/cache';
import { createEdgeClient } from './supabase/edge';
import { DEMO_STORES } from './demo-data';
import { getStorePlanStatus, isSupabaseConfigured } from './store-utils';
import { Store, Product } from './types';

export const getCachedStore = (slug: string) =>
  unstable_cache(
    async (): Promise<{ store: Store; products: Product[] } | null> => {
      // 1. Query remote Supabase if configured
      if (isSupabaseConfigured()) {
        try {
          const supabase = createEdgeClient();
          const { data: store, error: storeError } = await supabase
            .from('stores')
            .select('*')
            .eq('slug', slug)
            .single();

          if (!storeError && store) {
            let query = supabase
              .from('products')
              .select('*')
              .eq('store_id', store.id)
              .eq('is_available', true)
              .order('sort_order', { ascending: true })
              .order('created_at', { ascending: true });

            // Deterministic 20-item cap if on Free plan or expired trial
            const { isProActive } = getStorePlanStatus(store as Store);
            if (!isProActive) {
              query = query.limit(20);
            }

            const { data: products } = await query;

            return {
              store: store as Store,
              products: (products || []) as Product[],
            };
          }
        } catch (err) {
          console.error('Error fetching cached store:', err);
        }
      }

      // 2. Fallback to demo stores registry for local/offline preview
      if (DEMO_STORES[slug]) {
        return DEMO_STORES[slug];
      }

      return null;
    },
    [`store-${slug}`],
    { tags: [`store-${slug}`], revalidate: 3600 }
  )();

export const getSlugByCustomDomain = (domain: string) =>
  unstable_cache(
    async (): Promise<string | null> => {
      if (!isSupabaseConfigured()) return null;
      try {
        const supabase = createEdgeClient();
        const { data, error } = await supabase
          .from('stores')
          .select('slug, plan')
          .eq('custom_domain', domain.toLowerCase())
          .maybeSingle();

        if (!error && data && data.plan === 'business') {
          return data.slug;
        }
      } catch (err) {
        console.error('Error resolving custom domain:', err);
      }
      return null;
    },
    [`domain-${domain.toLowerCase()}`],
    { tags: [`domain-${domain.toLowerCase()}`], revalidate: 3600 }
  )();

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getDashboardContext } from '@/lib/dashboard-auth';
import { Product } from '@/lib/types';
import { ProductsManager } from '@/components/dashboard/ProductsManager';

export default async function DashboardProductsPage() {
  const { user, store } = await getDashboardContext();
  if (!user || !store) {
    redirect('/login');
  }

  const supabase = await createClient();
  const { data: products } = await supabase
    .from('products')
    .select('*')
    .eq('store_id', store.id)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  return <ProductsManager store={store} initialProducts={(products || []) as Product[]} />;
}

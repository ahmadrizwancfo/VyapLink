import { redirect } from 'next/navigation';
import { getDashboardContext, getDashboardDbClient } from '@/lib/dashboard-auth';
import { Product } from '@/lib/types';
import { ProductsManager } from '@/components/dashboard/ProductsManager';

export default async function DashboardProductsPage() {
  const { user, store, isDemoBypass } = await getDashboardContext();
  if (!user || !store) {
    redirect('/login');
  }

  const supabase = await getDashboardDbClient(isDemoBypass);
  const { data: products } = await supabase
    .from('products')
    .select('*')
    .eq('store_id', store.id)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  return <ProductsManager store={store} initialProducts={(products || []) as Product[]} />;
}

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getDashboardContext } from '@/lib/dashboard-auth';
import { Product } from '@/lib/types';
import { FastEditClient } from '@/components/dashboard/FastEditClient';

export default async function DashboardFastEditPage() {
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

  return <FastEditClient store={store} initialProducts={(products || []) as Product[]} />;
}

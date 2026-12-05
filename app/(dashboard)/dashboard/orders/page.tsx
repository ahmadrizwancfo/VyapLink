import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getDashboardContext } from '@/lib/dashboard-auth';
import { getStorePlanStatus } from '@/lib/store-utils';
import { StoreOrder } from '@/lib/types';
import { OrdersClient } from '@/components/dashboard/OrdersClient';

export default async function DashboardOrdersPage() {
  const { user, store } = await getDashboardContext();
  if (!user || !store) {
    redirect('/login');
  }

  const supabase = await createClient();
  const planStatus = getStorePlanStatus(store);

  let query = supabase
    .from('store_orders')
    .select('*')
    .eq('store_id', store.id)
    .order('created_at', { ascending: false });

  if (!planStatus.isProActive) {
    query = query.limit(50);
  } else {
    query = query.limit(200);
  }

  const { data: orders } = await query;

  return <OrdersClient store={store} initialOrders={(orders || []) as StoreOrder[]} />;
}

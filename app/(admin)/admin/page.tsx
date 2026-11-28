import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/store-utils';
import { Store } from '@/lib/types';
import { AdminClient, AdminStoreRow } from '@/components/admin/AdminClient';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  if (!isSupabaseConfigured()) {
    redirect('/login?next=/admin&setup=required');
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?next=/admin');
  }

  const { data: isAdmin, error: adminErr } = await supabase.rpc('is_admin');
  if (adminErr || !isAdmin) {
    redirect('/dashboard');
  }

  const [{ data: stores }, { data: events }, { data: products }] = await Promise.all([
    supabase.from('stores').select('*').order('created_at', { ascending: false }),
    supabase.from('store_events').select('store_id, event_type'),
    supabase.from('products').select('store_id'),
  ]);

  const statsMap = new Map<string, { views: number; orders: number; products: number }>();

  (events || []).forEach((ev) => {
    const cur = statsMap.get(ev.store_id) || { views: 0, orders: 0, products: 0 };
    if (ev.event_type === 'page_view') cur.views += 1;
    if (ev.event_type === 'whatsapp_order') cur.orders += 1;
    statsMap.set(ev.store_id, cur);
  });

  (products || []).forEach((p) => {
    const cur = statsMap.get(p.store_id) || { views: 0, orders: 0, products: 0 };
    cur.products += 1;
    statsMap.set(p.store_id, cur);
  });

  const rows: AdminStoreRow[] = ((stores || []) as Store[]).map((s) => {
    const st = statsMap.get(s.id) || { views: 0, orders: 0, products: 0 };
    return {
      ...s,
      views: st.views,
      orders: st.orders,
      productCount: st.products,
    };
  });

  return <AdminClient initialStores={rows} />;
}

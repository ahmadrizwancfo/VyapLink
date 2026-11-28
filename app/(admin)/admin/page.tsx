import {
  createAdminClient,
  isServiceRoleConfigured,
} from '@/lib/supabase/admin';
import { DEMO_STORES } from '@/lib/demo-data';
import { Store } from '@/lib/types';
import { AdminClient, AdminStoreRow } from '@/components/admin/AdminClient';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const serviceRoleReady = isServiceRoleConfigured();
  let rows: AdminStoreRow[] = [];

  if (serviceRoleReady) {
    try {
      const admin = createAdminClient();
      const [{ data: stores }, { data: events }, { data: products }] = await Promise.all([
        admin.from('stores').select('*').order('created_at', { ascending: false }),
        admin.from('store_events').select('store_id, event_type'),
        admin.from('products').select('store_id'),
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

      rows = ((stores || []) as Store[]).map((s) => {
        const st = statsMap.get(s.id) || { views: 0, orders: 0, products: 0 };
        return {
          ...s,
          views: st.views,
          orders: st.orders,
          productCount: st.products,
        };
      });
    } catch (err) {
      console.error('Admin stores fetch failed:', err);
    }
  } else {
    rows = Object.values(DEMO_STORES).map(({ store, products }) => ({
      ...store,
      views: 124,
      orders: 19,
      productCount: products.length,
    }));
  }

  return <AdminClient initialStores={rows} serviceRoleReady={serviceRoleReady} />;
}

import { redirect } from 'next/navigation';
import { getDashboardContext } from '@/lib/dashboard-auth';
import { QrCardGenerator } from '@/components/dashboard/QrCardGenerator';

export default async function DashboardQrPage() {
  const { user, store } = await getDashboardContext();
  if (!user || !store) {
    redirect('/login');
  }

  return <QrCardGenerator store={store} />;
}

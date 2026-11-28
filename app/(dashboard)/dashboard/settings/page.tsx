import { redirect } from 'next/navigation';
import { getDashboardContext } from '@/lib/dashboard-auth';
import { SettingsClient } from '@/components/dashboard/SettingsClient';

export default async function DashboardSettingsPage() {
  const { user, store } = await getDashboardContext();
  if (!user || !store) {
    redirect('/login');
  }

  return <SettingsClient store={store} />;
}

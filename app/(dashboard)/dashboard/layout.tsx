import { redirect } from 'next/navigation';
import { getDashboardContext } from '@/lib/dashboard-auth';
import { DashboardShell } from '@/components/dashboard/DashboardShell';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, store } = await getDashboardContext();

  if (!user) {
    redirect('/login?next=/dashboard');
  }

  if (!store) {
    redirect('/onboarding');
  }

  return <DashboardShell store={store}>{children}</DashboardShell>;
}

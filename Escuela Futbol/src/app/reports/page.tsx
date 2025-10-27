// src/app/reports/page.tsx
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { ReportsDashboard } from '@/components/reports/ReportsDashboard';

export default async function ReportsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth-token')?.value;

  if (!token) {
    redirect('/login');
  }

  const payload = verifyToken(token);
  if (!payload || payload.role !== 'ADMIN') {
    redirect('/dashboard');
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
  });

  if (!user) {
    redirect('/login');
  }

  return (
    <DashboardLayout user={{ name: user.name, role: user.role }}>
      <ReportsDashboard />
    </DashboardLayout>
  );
}
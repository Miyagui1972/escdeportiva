// src/app/attendance/page.tsx
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { AttendanceManager } from '@/components/attendance/AttendanceManager';

export default async function AttendancePage() {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth-token')?.value;

  if (!token) {
    redirect('/login');
  }

  const payload = verifyToken(token);
  if (!payload) {
    redirect('/login');
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
  });

  if (!user || !['ADMIN', 'COACH'].includes(user.role)) {
    redirect('/dashboard');
  }

  const students = await prisma.student.findMany({
    where: { isActive: true },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      category: true,
    },
    orderBy: { firstName: 'asc' },
  });

  return (
    <DashboardLayout user={{ name: user.name, role: user.role }}>
      <AttendanceManager students={students} />
    </DashboardLayout>
  );
}
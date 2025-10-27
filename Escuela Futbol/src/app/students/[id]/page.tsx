// src/app/students/[id]/page.tsx
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StudentProfile } from '@/components/students/StudentProfile';

export default async function StudentDetailPage({
  params,
}: {
  params: { id: string };
}) {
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

  if (!user) {
    redirect('/login');
  }

  // Verificar permisos
  if (user.role === 'PARENT') {
    const student = await prisma.student.findUnique({
      where: { id: params.id },
    });

    if (student?.parentId !== user.id) {
      redirect('/dashboard');
    }
  }

  const student = await prisma.student.findUnique({
    where: { id: params.id },
    include: {
      parent: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
        },
      },
      attendances: {
        orderBy: { date: 'desc' },
        take: 30,
      },
      payments: {
        orderBy: { year: 'desc', month: 'desc' },
        take: 12,
      },
      evaluations: {
        include: {
          coach: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        orderBy: { date: 'desc' },
        take: 10,
      },
    },
  });

  if (!student) {
    redirect('/students');
  }

  // Calcular estadísticas
  const totalAttendances = student.attendances.length;
  const presentCount = student.attendances.filter(
    (a) => a.status === 'PRESENT'
  ).length;
  const attendanceRate =
    totalAttendances > 0 ? (presentCount / totalAttendances) * 100 : 0;

  const pendingPayments = student.payments.filter(
    (p) => p.status === 'PENDING' || p.status === 'OVERDUE'
  ).length;

  const totalPaid = student.payments
    .filter((p) => p.status === 'PAID')
    .reduce((sum, p) => sum + p.amount, 0);

  const averageEvaluation =
    student.evaluations.length > 0
      ? student.evaluations.reduce((sum, e) => {
          const avg = (e.technical + e.tactical + e.physical + e.psychological) / 4;
          return sum + avg;
        }, 0) / student.evaluations.length
      : 0;

  const stats = {
    attendanceRate: attendanceRate.toFixed(1),
    totalAttendances,
    presentCount,
    pendingPayments,
    totalPaid,
    averageEvaluation: averageEvaluation.toFixed(1),
  };

  return (
    <DashboardLayout user={{ name: user.name, role: user.role }}>
      <StudentProfile student={student} stats={stats} userRole={user.role} />
    </DashboardLayout>
  );
}
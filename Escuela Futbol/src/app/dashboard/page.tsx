// src/app/dashboard/page.tsx
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { DashboardContent } from '@/components/dashboard/DashboardContent';

export default async function DashboardPage() {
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

  // Obtener datos según el rol
  let dashboardData: any = {};

  if (user.role === 'ADMIN') {
    const totalStudents = await prisma.student.count({
      where: { isActive: true },
    });

    const currentDate = new Date();
    const firstDayOfMonth = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      1
    );

    const attendanceStats = await prisma.attendance.groupBy({
      by: ['status'],
      where: {
        date: {
          gte: firstDayOfMonth,
        },
      },
      _count: true,
    });

    const totalAttendances = attendanceStats.reduce(
      (sum, stat) => sum + stat._count,
      0
    );
    const presentCount =
      attendanceStats.find((s) => s.status === 'PRESENT')?._count || 0;
    const attendanceRate =
      totalAttendances > 0 ? (presentCount / totalAttendances) * 100 : 0;

    const currentMonth = currentDate.getMonth() + 1;
    const currentYear = currentDate.getFullYear();

    const paymentStats = await prisma.payment.groupBy({
      by: ['status'],
      where: {
        month: currentMonth,
        year: currentYear,
      },
      _count: true,
      _sum: {
        amount: true,
      },
    });

    const totalRevenue =
      paymentStats.find((s) => s.status === 'PAID')?._sum.amount || 0;
    const pendingPayments =
      paymentStats.find((s) => s.status === 'PENDING')?._count || 0;

    const recentEvaluations = await prisma.evaluation.findMany({
      take: 5,
      orderBy: { date: 'desc' },
      include: {
        student: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
        coach: {
          select: {
            name: true,
          },
        },
      },
    });

    const recentPayments = await prisma.payment.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        student: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    dashboardData = {
      totalStudents,
      attendanceRate: attendanceRate.toFixed(1),
      totalRevenue,
      pendingPayments,
      recentEvaluations,
      recentPayments,
    };
  } else if (user.role === 'COACH') {
    const totalStudents = await prisma.student.count({
      where: { isActive: true },
    });

    const myEvaluations = await prisma.evaluation.count({
      where: { coachId: user.id },
    });

    const recentEvaluations = await prisma.evaluation.findMany({
      where: { coachId: user.id },
      take: 5,
      orderBy: { date: 'desc' },
      include: {
        student: {
          select: {
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    const currentDate = new Date();
    const firstDayOfMonth = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      1
    );

    const attendanceStats = await prisma.attendance.groupBy({
      by: ['status'],
      where: {
        date: {
          gte: firstDayOfMonth,
        },
      },
      _count: true,
    });

    const totalAttendances = attendanceStats.reduce(
      (sum, stat) => sum + stat._count,
      0
    );
    const presentCount =
      attendanceStats.find((s) => s.status === 'PRESENT')?._count || 0;
    const attendanceRate =
      totalAttendances > 0 ? (presentCount / totalAttendances) * 100 : 0;

    dashboardData = {
      totalStudents,
      myEvaluations,
      attendanceRate: attendanceRate.toFixed(1),
      recentEvaluations,
    };
  } else if (user.role === 'PARENT') {
    const myStudents = await prisma.student.findMany({
      where: { parentId: user.id, isActive: true },
      include: {
        attendances: {
          orderBy: { date: 'desc' },
          take: 10,
        },
        payments: {
          where: {
            status: { in: ['PENDING', 'OVERDUE'] },
          },
          orderBy: { year: 'desc', month: 'desc' },
        },
        evaluations: {
          orderBy: { date: 'desc' },
          take: 5,
          include: {
            coach: {
              select: {
                name: true,
              },
            },
          },
        },
      },
    });

    dashboardData = {
      myStudents,
    };
  }

  return (
    <DashboardLayout user={{ name: user.name, role: user.role }}>
      <DashboardContent data={dashboardData} userRole={user.role} />
    </DashboardLayout>
  );
}
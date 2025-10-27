// src/app/api/reports/stats/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload || payload.role !== 'ADMIN') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 });
    }

    // Estadísticas generales
    const totalStudents = await prisma.student.count({
      where: { isActive: true },
    });

    const totalUsers = await prisma.user.count();

    const totalCoaches = await prisma.user.count({
      where: { role: 'COACH' },
    });

    const totalParents = await prisma.user.count({
      where: { role: 'PARENT' },
    });

    // Estudiantes por categoría
    const studentsByCategory = await prisma.student.groupBy({
      by: ['category'],
      where: { isActive: true },
      _count: true,
    });

    // Asistencia del mes actual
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

    // Pagos del mes actual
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

    const totalPayments = paymentStats.reduce((sum, stat) => sum + stat._count, 0);
    const paidCount =
      paymentStats.find((s) => s.status === 'PAID')?._count || 0;
    const totalRevenue =
      paymentStats.find((s) => s.status === 'PAID')?._sum.amount || 0;
    const pendingRevenue =
      paymentStats.find((s) => s.status === 'PENDING')?._sum.amount || 0;

    // Evaluaciones promedio
    const evaluations = await prisma.evaluation.findMany({
      where: {
        date: {
          gte: firstDayOfMonth,
        },
      },
    });

    const avgEvaluation =
      evaluations.length > 0
        ? evaluations.reduce((sum, e) => {
            const avg =
              (e.technical + e.tactical + e.physical + e.psychological) / 4;
            return sum + avg;
          }, 0) / evaluations.length
        : 0;

    // Tendencia de asistencia (últimos 6 meses)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const attendanceTrend = await prisma.$queryRaw<
      Array<{ month: number; year: number; total: bigint; present: bigint }>
    >`
      SELECT 
        EXTRACT(MONTH FROM date) as month,
        EXTRACT(YEAR FROM date) as year,
        COUNT(*) as total,
        SUM(CASE WHEN status = 'PRESENT' THEN 1 ELSE 0 END) as present
      FROM "Attendance"
      WHERE date >= ${sixMonthsAgo}
      GROUP BY EXTRACT(YEAR FROM date), EXTRACT(MONTH FROM date)
      ORDER BY year, month
    `;

    // Tendencia de ingresos (últimos 6 meses)
    const revenueTrend = await prisma.$queryRaw<
      Array<{ month: number; year: number; total: bigint }>
    >`
      SELECT 
        month,
        year,
        SUM(amount) as total
      FROM "Payment"
      WHERE status = 'PAID'
        AND (year * 12 + month) >= ${currentYear * 12 + currentMonth - 6}
      GROUP BY year, month
      ORDER BY year, month
    `;

    return NextResponse.json({
      general: {
        totalStudents,
        totalUsers,
        totalCoaches,
        totalParents,
      },
      studentsByCategory: studentsByCategory.map((cat) => ({
        category: cat.category,
        count: cat._count,
      })),
      attendance: {
        rate: attendanceRate.toFixed(1),
        total: totalAttendances,
        present: presentCount,
        stats: attendanceStats,
      },
      payments: {
        total: totalPayments,
        paid: paidCount,
        totalRevenue,
        pendingRevenue,
        stats: paymentStats,
      },
      evaluations: {
        average: avgEvaluation.toFixed(1),
        total: evaluations.length,
      },
      trends: {
        attendance: attendanceTrend.map((t) => ({
          month: Number(t.month),
          year: Number(t.year),
          rate:
            Number(t.total) > 0
              ? ((Number(t.present) / Number(t.total)) * 100).toFixed(1)
              : '0',
        })),
        revenue: revenueTrend.map((r) => ({
          month: Number(r.month),
          year: Number(r.year),
          total: Number(r.total),
        })),
      },
    });
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
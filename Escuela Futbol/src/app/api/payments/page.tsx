// src/app/payments/page.tsx
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { PaymentsTable } from '@/components/payments/PaymentsTable';

export default async function PaymentsPage() {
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

  let payments;
  let students;

  if (user.role === 'PARENT') {
    // Padres solo ven pagos de sus hijos
    const myStudents = await prisma.student.findMany({
      where: { parentId: user.id, isActive: true },
      select: { id: true },
    });

    payments = await prisma.payment.findMany({
      where: {
        studentId: { in: myStudents.map((s) => s.id) },
      },
      include: {
        student: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            category: true,
          },
        },
      },
      orderBy: [{ year: 'desc' }, { month: 'desc' }],
    });

    students = [];
  } else {
    // Admin ve todos los pagos
    payments = await prisma.payment.findMany({
      include: {
        student: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            category: true,
          },
        },
      },
      orderBy: [{ year: 'desc' }, { month: 'desc' }],
    });

    students = await prisma.student.findMany({
      where: { isActive: true },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        category: true,
      },
      orderBy: { firstName: 'asc' },
    });
  }

  return (
    <DashboardLayout user={{ name: user.name, role: user.role }}>
      <PaymentsTable
        initialPayments={payments}
        students={students}
        userRole={user.role}
      />
    </DashboardLayout>
  );
}
// src/app/evaluations/page.tsx
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { EvaluationsTable } from '@/components/evaluations/EvaluationsTable';

export default async function EvaluationsPage() {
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

  let evaluations;
  let students;

  if (user.role === 'PARENT') {
    const myStudents = await prisma.student.findMany({
      where: { parentId: user.id, isActive: true },
      select: { id: true },
    });

    evaluations = await prisma.evaluation.findMany({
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
        coach: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { date: 'desc' },
    });

    students = [];
  } else {
    evaluations = await prisma.evaluation.findMany({
      include: {
        student: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            category: true,
          },
        },
        coach: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { date: 'desc' },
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
      <EvaluationsTable
        initialEvaluations={evaluations}
        students={students}
        userRole={user.role}
      />
    </DashboardLayout>
  );
}
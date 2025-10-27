// src/app/students/page.tsx
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { StudentsTable } from '@/components/students/StudentsTable';

export default async function StudentsPage() {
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
    include: {
      parent: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
    orderBy: { firstName: 'asc' },
  });

  const parents = await prisma.user.findMany({
    where: { role: 'PARENT', isActive: true },
    select: {
      id: true,
      name: true,
      email: true,
    },
  });

  return (
    <DashboardLayout user={{ name: user.name, role: user.role }}>
      <StudentsTable 
        initialStudents={students} 
        parents={parents}
        userRole={user.role}
      />
    </DashboardLayout>
  );
}
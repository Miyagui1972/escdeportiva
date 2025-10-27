// src/app/api/export/attendance/route.ts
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
    if (!payload || !['ADMIN', 'COACH'].includes(payload.role)) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const format = searchParams.get('format') || 'csv';
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    const where: any = {};
    if (startDate) where.date = { gte: new Date(startDate) };
    if (endDate) {
      where.date = { ...where.date, lte: new Date(endDate) };
    }

    const attendances = await prisma.attendance.findMany({
      where,
      include: {
        student: {
          select: {
            rut: true,
            firstName: true,
            lastName: true,
            category: true,
          },
        },
      },
      orderBy: { date: 'desc' },
    });

    if (format === 'csv') {
      const headers = [
        'Fecha',
        'RUT Estudiante',
        'Nombre',
        'Apellido',
        'Categoría',
        'Estado',
        'Notas',
      ];

      const rows = attendances.map((attendance) => [
        new Date(attendance.date).toLocaleDateString('es-CL'),
        attendance.student.rut,
        attendance.student.firstName,
        attendance.student.lastName,
        attendance.student.category,
        attendance.status,
        attendance.notes || '',
      ]);

      const csv = [
        headers.join(','),
        ...rows.map((row) =>
          row.map((cell) => `"${cell.toString().replace(/"/g, '""')}"`).join(',')
        ),
      ].join('\n');

      return new NextResponse(csv, {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="asistencia_${new Date().toISOString().split('T')[0]}.csv"`,
        },
      });
    }

    return NextResponse.json({ error: 'Formato no soportado' }, { status: 400 });
  } catch (error) {
    console.error('Error al exportar asistencia:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
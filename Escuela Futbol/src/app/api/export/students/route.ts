// src/app/api/export/students/route.ts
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

    const students = await prisma.student.findMany({
      where: { isActive: true },
      include: {
        parent: {
          select: {
            name: true,
            email: true,
            phone: true,
          },
        },
      },
      orderBy: { firstName: 'asc' },
    });

    if (format === 'csv') {
      // Generar CSV
      const headers = [
        'RUT',
        'Nombre',
        'Apellido',
        'Fecha Nacimiento',
        'Categoría',
        'Dirección',
        'Teléfono Emergencia',
        'Apoderado',
        'Email Apoderado',
        'Teléfono Apoderado',
      ];

      const rows = students.map((student) => [
        student.rut,
        student.firstName,
        student.lastName,
        new Date(student.birthDate).toLocaleDateString('es-CL'),
        student.category,
        student.address,
        student.emergencyPhone,
        student.parent?.name || '',
        student.parent?.email || '',
        student.parent?.phone || '',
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
          'Content-Disposition': `attachment; filename="estudiantes_${new Date().toISOString().split('T')[0]}.csv"`,
        },
      });
    } else if (format === 'json') {
      return NextResponse.json({ students });
    }

    return NextResponse.json({ error: 'Formato no soportado' }, { status: 400 });
  } catch (error) {
    console.error('Error al exportar estudiantes:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
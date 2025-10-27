// src/app/api/export/payments/route.ts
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

    const { searchParams } = new URL(request.url);
    const format = searchParams.get('format') || 'csv';
    const year = searchParams.get('year');
    const month = searchParams.get('month');

    const where: any = {};
    if (year) where.year = parseInt(year);
    if (month) where.month = parseInt(month);

    const payments = await prisma.payment.findMany({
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
      orderBy: [{ year: 'desc' }, { month: 'desc' }],
    });

    if (format === 'csv') {
      const headers = [
        'Mes',
        'Año',
        'RUT Estudiante',
        'Nombre',
        'Apellido',
        'Categoría',
        'Monto',
        'Estado',
        'Fecha Pago',
        'Método Pago',
        'Notas',
      ];

      const rows = payments.map((payment) => [
        payment.month,
        payment.year,
        payment.student.rut,
        payment.student.firstName,
        payment.student.lastName,
        payment.student.category,
        payment.amount,
        payment.status,
        payment.paymentDate
          ? new Date(payment.paymentDate).toLocaleDateString('es-CL')
          : '',
        payment.paymentMethod || '',
        payment.notes || '',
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
          'Content-Disposition': `attachment; filename="pagos_${new Date().toISOString().split('T')[0]}.csv"`,
        },
      });
    }

    return NextResponse.json({ error: 'Formato no soportado' }, { status: 400 });
  } catch (error) {
    console.error('Error al exportar pagos:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
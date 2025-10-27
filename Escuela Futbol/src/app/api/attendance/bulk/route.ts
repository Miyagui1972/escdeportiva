// src/app/api/attendance/bulk/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload || !['ADMIN', 'COACH'].includes(payload.role)) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 });
    }

    const { date, attendances } = await request.json();

    // Eliminar asistencias existentes para esa fecha
    await prisma.attendance.deleteMany({
      where: {
        date: {
          gte: new Date(new Date(date).setHours(0, 0, 0, 0)),
          lt: new Date(new Date(date).setHours(23, 59, 59, 999)),
        },
      },
    });

    // Crear nuevas asistencias
    const created = await prisma.attendance.createMany({
      data: attendances.map((att: any) => ({
        studentId: att.studentId,
        date: new Date(date),
        status: att.status,
        notes: att.notes || null,
      })),
    });

    return NextResponse.json({ count: created.count }, { status: 201 });
  } catch (error) {
    console.error('Error al guardar asistencias:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
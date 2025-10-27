// src/app/api/attendance/route.ts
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
    if (!payload) {
      return NextResponse.json({ error: 'Token inválido' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');
    const studentId = searchParams.get('studentId');

    const where: any = {};

    if (date) {
      const targetDate = new Date(date);
      where.date = {
        gte: new Date(targetDate.setHours(0, 0, 0, 0)),
        lt: new Date(targetDate.setHours(23, 59, 59, 999)),
      };
    }

    if (studentId) {
      where.studentId = studentId;
    }

    const attendances = await prisma.attendance.findMany({
      where,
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
      orderBy: { date: 'desc' },
    });

    return NextResponse.json({ attendances });
  } catch (error) {
    console.error('Error al obtener asistencias:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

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

    const data = await request.json();

    // Verificar si ya existe asistencia para ese estudiante en esa fecha
    const existingAttendance = await prisma.attendance.findFirst({
      where: {
        studentId: data.studentId,
        date: {
          gte: new Date(new Date(data.date).setHours(0, 0, 0, 0)),
          lt: new Date(new Date(data.date).setHours(23, 59, 59, 999)),
        },
      },
    });

    if (existingAttendance) {
      return NextResponse.json(
        { error: 'Ya existe un registro de asistencia para este día' },
        { status: 400 }
      );
    }

    const attendance = await prisma.attendance.create({
      data: {
        studentId: data.studentId,
        date: new Date(data.date),
        status: data.status,
        notes: data.notes || null,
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
    });

    return NextResponse.json({ attendance }, { status: 201 });
  } catch (error) {
    console.error('Error al crear asistencia:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
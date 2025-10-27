// src/app/api/evaluations/route.ts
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
    const studentId = searchParams.get('studentId');
    const coachId = searchParams.get('coachId');

    const where: any = {};

    if (studentId) where.studentId = studentId;
    if (coachId) where.coachId = coachId;

    // Si es padre, solo ver evaluaciones de sus hijos
    if (payload.role === 'PARENT') {
      const students = await prisma.student.findMany({
        where: { parentId: payload.userId },
        select: { id: true },
      });
      where.studentId = { in: students.map((s) => s.id) };
    }

    const evaluations = await prisma.evaluation.findMany({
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
        coach: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { date: 'desc' },
    });

    return NextResponse.json({ evaluations });
  } catch (error) {
    console.error('Error al obtener evaluaciones:', error);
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

    const evaluation = await prisma.evaluation.create({
      data: {
        studentId: data.studentId,
        coachId: payload.userId,
        date: new Date(data.date),
        technical: data.technical,
        tactical: data.tactical,
        physical: data.physical,
        psychological: data.psychological,
        comments: data.comments || null,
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
    });

    return NextResponse.json({ evaluation }, { status: 201 });
  } catch (error) {
    console.error('Error al crear evaluación:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
// src/app/api/evaluations/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    // Verificar que el coach solo pueda editar sus propias evaluaciones
    if (payload.role === 'COACH') {
      const evaluation = await prisma.evaluation.findUnique({
        where: { id: params.id },
      });

      if (evaluation?.coachId !== payload.userId) {
        return NextResponse.json({ error: 'No autorizado' }, { status: 403 });
      }
    }

    const evaluation = await prisma.evaluation.update({
      where: { id: params.id },
      data: {
        date: data.date ? new Date(data.date) : undefined,
        technical: data.technical,
        tactical: data.tactical,
        physical: data.physical,
        psychological: data.psychological,
        comments: data.comments,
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

    return NextResponse.json({ evaluation });
  } catch (error) {
    console.error('Error al actualizar evaluación:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const token = request.cookies.get('auth-token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload || payload.role !== 'ADMIN') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 });
    }

    await prisma.evaluation.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error al eliminar evaluación:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
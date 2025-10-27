// src/app/api/notifications/route.ts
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
    const unreadOnly = searchParams.get('unreadOnly') === 'true';

    const where: any = { userId: payload.userId };
    if (unreadOnly) {
      where.isRead = false;
    }

    const notifications = await prisma.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    const unreadCount = await prisma.notification.count({
      where: { userId: payload.userId, isRead: false },
    });

    return NextResponse.json({ notifications, unreadCount });
  } catch (error) {
    console.error('Error al obtener notificaciones:', error);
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
    if (!payload || payload.role !== 'ADMIN') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 });
    }

    const data = await request.json();

    // Crear notificación para usuarios específicos o todos
    if (data.userIds && Array.isArray(data.userIds)) {
      const notifications = await prisma.notification.createMany({
        data: data.userIds.map((userId: string) => ({
          userId,
          title: data.title,
          message: data.message,
          type: data.type || 'INFO',
          link: data.link || null,
        })),
      });

      return NextResponse.json({ notifications }, { status: 201 });
    } else if (data.broadcast) {
      // Enviar a todos los usuarios
      const users = await prisma.user.findMany({
        select: { id: true },
      });

      const notifications = await prisma.notification.createMany({
        data: users.map((user) => ({
          userId: user.id,
          title: data.title,
          message: data.message,
          type: data.type || 'INFO',
          link: data.link || null,
        })),
      });

      return NextResponse.json({ notifications }, { status: 201 });
    }

    return NextResponse.json(
      { error: 'Debe especificar userIds o broadcast' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Error al crear notificación:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}
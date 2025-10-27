// src/lib/notifications.ts
import { prisma } from './prisma';

export async function createNotification(
  userId: string,
  title: string,
  message: string,
  type: 'INFO' | 'WARNING' | 'SUCCESS' | 'ERROR' | 'PAYMENT' | 'ATTENDANCE' | 'EVALUATION',
  link?: string
) {
  try {
    await prisma.notification.create({
      data: {
        userId,
        title,
        message,
        type,
        link,
      },
    });
  } catch (error) {
    console.error('Error al crear notificación:', error);
  }
}

export async function notifyPaymentDue(studentId: string, month: number, year: number) {
  try {
    const student = await prisma.student.findUnique({
      where: { id: studentId },
      include: { parent: true },
    });

    if (student?.parent) {
      await createNotification(
        student.parent.id,
        'Pago Pendiente',
        `El pago de ${month}/${year} para ${student.firstName} ${student.lastName} está pendiente.`,
        'PAYMENT',
        `/payments`
      );
    }
  } catch (error) {
    console.error('Error al notificar pago pendiente:', error);
  }
}

export async function notifyNewEvaluation(studentId: string, evaluationId: string) {
  try {
    const student = await prisma.student.findUnique({
      where: { id: studentId },
      include: { parent: true },
    });

    if (student?.parent) {
      await createNotification(
        student.parent.id,
        'Nueva Evaluación',
        `Se ha registrado una nueva evaluación para ${student.firstName} ${student.lastName}.`,
        'EVALUATION',
        `/students/${studentId}`
      );
    }
  } catch (error) {
    console.error('Error al notificar nueva evaluación:', error);
  }
}

export async function notifyLowAttendance(studentId: string, attendanceRate: number) {
  try {
    const student = await prisma.student.findUnique({
      where: { id: studentId },
      include: { parent: true },
    });

    if (student?.parent) {
      await createNotification(
        student.parent.id,
        'Alerta de Asistencia',
        `La asistencia de ${student.firstName} ${student.lastName} es del ${attendanceRate}%. Se recomienda mejorar la asistencia.`,
        'WARNING',
        `/students/${studentId}`
      );
    }
  } catch (error) {
    console.error('Error al notificar baja asistencia:', error);
  }
}
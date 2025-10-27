// src/components/dashboard/DashboardContent.tsx
'use client';

import React from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useRouter } from 'next/navigation';

interface DashboardContentProps {
  data: any;
  userRole: string;
}

export const DashboardContent: React.FC<DashboardContentProps> = ({
  data,
  userRole,
}) => {
  const router = useRouter();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
    }).format(amount);
  };

  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-green-600';
    if (score >= 6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const calculateAverage = (evaluation: any) => {
    return (
      (evaluation.technical +
        evaluation.tactical +
        evaluation.physical +
        evaluation.psychological) /
      4
    ).toFixed(1);
  };

  if (userRole === 'ADMIN') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">
            Bienvenido al panel de administración
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Estudiantes Activos</p>
                <p className="text-3xl font-bold text-primary-600">
                  {data.totalStudents}
                </p>
              </div>
              <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                <span className="text-2xl">👥</span>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Asistencia del Mes</p>
                <p className="text-3xl font-bold text-blue-600">
                  {data.attendanceRate}%
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-2xl">📊</span>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Ingresos del Mes</p>
                <p className="text-2xl font-bold text-green-600">
                  {formatCurrency(data.totalRevenue)}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <span className="text-2xl">💰</span>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Pagos Pendientes</p>
                <p className="text-3xl font-bold text-yellow-600">
                  {data.pendingPayments}
                </p>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                <span className="text-2xl">⏳</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Evaluaciones Recientes
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => router.push('/evaluations')}
                >
                  Ver todas →
                </Button>
              </div>
              <div className="space-y-3">
                {data.recentEvaluations.map((evaluation: any) => {
                  const avg = parseFloat(calculateAverage(evaluation));
                  return (
                    <div
                      key={evaluation.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">
                          {evaluation.student.firstName}{' '}
                          {evaluation.student.lastName}
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(evaluation.date).toLocaleDateString('es-CL')} -{' '}
                          {evaluation.coach.name}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className={`text-lg font-bold ${getScoreColor(avg)}`}>
                          {avg}
                        </p>
                        <p className="text-xs text-gray-500">promedio</p>
                      </div>
                    </div>
                  );
                })}
                {data.recentEvaluations.length === 0 && (
                  <p className="text-center text-gray-500 py-4">
                    No hay evaluaciones recientes
                  </p>
                )}
              </div>
            </div>
          </Card>

          <Card>
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Pagos Recientes
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => router.push('/payments')}
                >
                  Ver todos →
                </Button>
              </div>
              <div className="space-y-3">
                {data.recentPayments.map((payment: any) => (
                  <div
                    key={payment.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        {payment.student.firstName} {payment.student.lastName}
                      </p>
                      <p className="text-xs text-gray-500">
                        {payment.month}/{payment.year}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-gray-900">
                        {formatCurrency(payment.amount)}
                      </p>
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          payment.status === 'PAID'
                            ? 'bg-green-100 text-green-800'
                            : payment.status === 'PENDING'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {payment.status === 'PAID'
                          ? 'Pagado'
                          : payment.status === 'PENDING'
                          ? 'Pendiente'
                          : 'Vencido'}
                      </span>
                    </div>
                  </div>
                ))}
                {data.recentPayments.length === 0 && (
                  <p className="text-center text-gray-500 py-4">
                    No hay pagos recientes
                  </p>
                )}
              </div>
            </div>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card>
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Acciones Rápidas
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <button
                onClick={() => router.push('/students')}
                className="p-4 bg-primary-50 hover:bg-primary-100 rounded-lg transition-colors text-center"
              >
                <span className="text-3xl block mb-2">👥</span>
                <span className="text-sm font-medium text-gray-900">
                  Gestionar Estudiantes
                </span>
              </button>
              <button
                onClick={() => router.push('/attendance')}
                className="p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors text-center"
              >
                <span className="text-3xl block mb-2">✓</span>
                <span className="text-sm font-medium text-gray-900">
                  Registrar Asistencia
                </span>
              </button>
              <button
                onClick={() => router.push('/payments')}
                className="p-4 bg-green-50 hover:bg-green-100 rounded-lg transition-colors text-center"
              >
                <span className="text-3xl block mb-2">💰</span>
                <span className="text-sm font-medium text-gray-900">
                  Gestionar Pagos
                </span>
              </button>
              <button
                onClick={() => router.push('/reports')}
                className="p-4 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors text-center"
              >
                <span className="text-3xl block mb-2">📊</span>
                <span className="text-sm font-medium text-gray-900">
                  Ver Reportes
                </span>
              </button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  if (userRole === 'COACH') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">Panel de entrenador</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Estudiantes Activos</p>
                <p className="text-3xl font-bold text-primary-600">
                  {data.totalStudents}
                </p>
              </div>
              <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                <span className="text-2xl">👥</span>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Mis Evaluaciones</p>
                <p className="text-3xl font-bold text-blue-600">
                  {data.myEvaluations}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-2xl">⭐</span>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Asistencia del Mes</p>
                <p className="text-3xl font-bold text-green-600">
                  {data.attendanceRate}%
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <span className="text-2xl">📊</span>
              </div>
            </div>
          </Card>
        </div>

        <Card>
          <div className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Mis Evaluaciones Recientes
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.push('/evaluations')}
              >
                Ver todas →
              </Button>
            </div>
            <div className="space-y-3">
              {data.recentEvaluations.map((evaluation: any) => {
                const avg = parseFloat(calculateAverage(evaluation));
                return (
                  <div
                    key={evaluation.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        {evaluation.student.firstName}{' '}
                        {evaluation.student.lastName}
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(evaluation.date).toLocaleDateString('es-CL')}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className={`text-lg font-bold ${getScoreColor(avg)}`}>
                        {avg}
                      </p>
                      <p className="text-xs text-gray-500">promedio</p>
                    </div>
                  </div>
                );
              })}
              {data.recentEvaluations.length === 0 && (
                <p className="text-center text-gray-500 py-4">
                  No hay evaluaciones recientes
                </p>
              )}
            </div>
          </div>
        </Card>

        <Card>
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Acciones Rápidas
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <button
                onClick={() => router.push('/students')}
                className="p-4 bg-primary-50 hover:bg-primary-100 rounded-lg transition-colors text-center"
              >
                <span className="text-3xl block mb-2">👥</span>
                <span className="text-sm font-medium text-gray-900">
                  Ver Estudiantes
                </span>
              </button>
              <button
                onClick={() => router.push('/attendance')}
                className="p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors text-center"
              >
                <span className="text-3xl block mb-2">✓</span>
                <span className="text-sm font-medium text-gray-900">
                  Registrar Asistencia
                </span>
              </button>
              <button
                onClick={() => router.push('/evaluations')}
                className="p-4 bg-green-50 hover:bg-green-100 rounded-lg transition-colors text-center"
              >
                <span className="text-3xl block mb-2">⭐</span>
                <span className="text-sm font-medium text-gray-900">
                  Nueva Evaluación
                </span>
              </button>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  if (userRole === 'PARENT') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mt-1">Panel de apoderado</p>
        </div>

        {data.myStudents.length === 0 ? (
          <Card className="p-12 text-center">
            <span className="text-6xl mb-4 block">👤</span>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No tienes estudiantes asignados
            </h3>
            <p className="text-gray-500">
              Contacta al administrador para asignar estudiantes a tu cuenta
            </p>
          </Card>
        ) : (
          <div className="space-y-6">
            {data.myStudents.map((student: any) => {
              const totalAttendances = student.attendances.length;
              const presentCount = student.attendances.filter(
                (a: any) => a.status === 'PRESENT'
              ).length;
              const attendanceRate =
                totalAttendances > 0
                  ? ((presentCount / totalAttendances) * 100).toFixed(1)
                  : '0';

              const avgEvaluation =
                student.evaluations.length > 0
                  ? (
                      student.evaluations.reduce((sum: number, e: any) => {
                        const avg =
                          (e.technical + e.tactical + e.physical + e.psychological) /
                          4;
                        return sum + avg;
                      }, 0) / student.evaluations.length
                    ).toFixed(1)
                  : '0';

              return (
                <Card key={student.id}>
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-6">
                      <div>
                        <h2 className="text-2xl font-bold text-gray-900">
                          {student.firstName} {student.lastName}
                        </h2>
                        <p className="text-gray-500 mt-1">
                          Categoría: {student.category}
                        </p>
                      </div>
                      <Button
                        onClick={() => router.push(`/students/${student.id}`)}
                      >
                        Ver Perfil Completo
                      </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                      <div className="bg-primary-50 rounded-lg p-4">
                        <p className="text-sm text-gray-600 mb-1">Asistencia</p>
                        <p className="text-3xl font-bold text-primary-600">
                          {attendanceRate}%
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {presentCount} de {totalAttendances} clases
                        </p>
                      </div>

                      <div className="bg-yellow-50 rounded-lg p-4">
                        <p className="text-sm text-gray-600 mb-1">
                          Pagos Pendientes
                        </p>
                        <p className="text-3xl font-bold text-yellow-600">
                          {student.payments.length}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">cuotas</p>
                      </div>

                      <div className="bg-blue-50 rounded-lg p-4">
                        <p className="text-sm text-gray-600 mb-1">
                          Evaluación Promedio
                        </p>
                        <p
                          className={`text-3xl font-bold ${getScoreColor(
                            parseFloat(avgEvaluation)
                          )}`}
                        >
                          {avgEvaluation}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">sobre 10</p>
                      </div>
                    </div>

                    {student.payments.length > 0 && (
                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                        <div className="flex items-start">
                          <span className="text-2xl mr-3">⚠️</span>
                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-900 mb-2">
                              Pagos Pendientes
                            </h4>
                            <div className="space-y-1">
                              {student.payments.map((payment: any) => (
                                <p key={payment.id} className="text-sm text-gray-700">
                                  • {payment.month}/{payment.year} -{' '}
                                  {formatCurrency(payment.amount)}
                                </p>
                              ))}
                            </div>
                            <Button
                              size="sm"
                              className="mt-3"
                              onClick={() => router.push('/payments')}
                            >
                              Ver Pagos
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}

                    {student.evaluations.length > 0 && (
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-3">
                          Últimas Evaluaciones
                        </h4>
                        <div className="space-y-2">
                          {student.evaluations.slice(0, 3).map((evaluation: any) => {
                            const avg = parseFloat(calculateAverage(evaluation));
                            return (
                              <div
                                key={evaluation.id}
                                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                              >
                                <div className="flex-1">
                                  <p className="text-sm font-medium text-gray-900">
                                    {new Date(evaluation.date).toLocaleDateString(
                                      'es-CL'
                                    )}
                                  </p>
                                  <p className="text-xs text-gray-500">
                                    Evaluado por: {evaluation.coach.name}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <p
                                    className={`text-lg font-bold ${getScoreColor(
                                      avg
                                    )}`}
                                  >
                                    {avg}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return null;
};
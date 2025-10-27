// src/components/students/StudentProfile.tsx
'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useRouter } from 'next/navigation';

interface StudentProfileProps {
  student: any;
  stats: {
    attendanceRate: string;
    totalAttendances: number;
    presentCount: number;
    pendingPayments: number;
    totalPaid: number;
    averageEvaluation: string;
  };
  userRole: string;
}

export const StudentProfile: React.FC<StudentProfileProps> = ({
  student,
  stats,
  userRole,
}) => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'info' | 'attendance' | 'payments' | 'evaluations'>(
    'info'
  );

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
    }).format(amount);
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      PAID: 'bg-green-100 text-green-800',
      PENDING: 'bg-yellow-100 text-yellow-800',
      OVERDUE: 'bg-red-100 text-red-800',
      PRESENT: 'bg-green-100 text-green-800',
      ABSENT: 'bg-red-100 text-red-800',
      EXCUSED: 'bg-blue-100 text-blue-800',
    };

    const labels = {
      PAID: 'Pagado',
      PENDING: 'Pendiente',
      OVERDUE: 'Vencido',
      PRESENT: 'Presente',
      ABSENT: 'Ausente',
      EXCUSED: 'Justificado',
    };

    return (
      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${styles[status as keyof typeof styles]}`}>
        {labels[status as keyof typeof labels]}
      </span>
    );
  };

  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-green-600';
    if (score >= 6) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <button
            onClick={() => router.back()}
            className="text-primary-600 hover:text-primary-800 mb-2 flex items-center"
          >
            ← Volver
          </button>
          <h1 className="text-3xl font-bold text-gray-900">
            {student.firstName} {student.lastName}
          </h1>
          <p className="text-gray-500 mt-1">RUT: {student.rut}</p>
        </div>
        {userRole === 'ADMIN' && (
          <Button onClick={() => router.push(`/students/${student.id}/edit`)}>
            Editar Perfil
          </Button>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Asistencia</p>
              <p className="text-3xl font-bold text-primary-600">{stats.attendanceRate}%</p>
              <p className="text-xs text-gray-400 mt-1">
                {stats.presentCount} de {stats.totalAttendances}
              </p>
            </div>
            <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
              <span className="text-2xl">📊</span>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Pagos Pendientes</p>
              <p className="text-3xl font-bold text-yellow-600">{stats.pendingPayments}</p>
              <p className="text-xs text-gray-400 mt-1">cuotas</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
              <span className="text-2xl">💰</span>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Pagado</p>
              <p className="text-2xl font-bold text-green-600">
                {formatCurrency(stats.totalPaid)}
              </p>
              <p className="text-xs text-gray-400 mt-1">histórico</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <span className="text-2xl">✓</span>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Evaluación Promedio</p>
              <p className={`text-3xl font-bold ${getScoreColor(parseFloat(stats.averageEvaluation))}`}>
                {stats.averageEvaluation}
              </p>
              <p className="text-xs text-gray-400 mt-1">sobre 10</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <span className="text-2xl">⭐</span>
            </div>
          </div>
        </Card>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'info', label: 'Información' },
            { id: 'attendance', label: 'Asistencia' },
            { id: 'payments', label: 'Pagos' },
            { id: 'evaluations', label: 'Evaluaciones' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'info' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Información Personal
              </h3>
              <dl className="space-y-3">
                <div>
                  <dt className="text-sm font-medium text-gray-500">Fecha de Nacimiento</dt>
                  <dd className="text-sm text-gray-900">
                    {new Date(student.birthDate).toLocaleDateString('es-CL')}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Edad</dt>
                  <dd className="text-sm text-gray-900">
                    {new Date().getFullYear() -
                      new Date(student.birthDate).getFullYear()}{' '}
                    años
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Categoría</dt>
                  <dd className="text-sm text-gray-900">{student.category}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Dirección</dt>
                  <dd className="text-sm text-gray-900">{student.address}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Teléfono de Emergencia</dt>
                  <dd className="text-sm text-gray-900">{student.emergencyPhone}</dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-gray-500">Estado</dt>
                  <dd className="text-sm text-gray-900">
                    {student.isActive ? (
                      <span className="text-green-600 font-semibold">Activo</span>
                    ) : (
                      <span className="text-red-600 font-semibold">Inactivo</span>
                    )}
                  </dd>
                </div>
              </dl>
            </div>
          </Card>

          <Card>
            <div className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Información del Apoderado
              </h3>
              {student.parent ? (
                <dl className="space-y-3">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Nombre</dt>
                    <dd className="text-sm text-gray-900">{student.parent.name}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Email</dt>
                    <dd className="text-sm text-gray-900">{student.parent.email}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Teléfono</dt>
                    <dd className="text-sm text-gray-900">{student.parent.phone || '-'}</dd>
                  </div>
                </dl>
              ) : (
                <p className="text-sm text-gray-500">No hay apoderado asignado</p>
              )}
            </div>
          </Card>

          {student.medicalInfo && (
            <Card className="lg:col-span-2">
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Información Médica
                </h3>
                <p className="text-sm text-gray-700 whitespace-pre-wrap">
                  {student.medicalInfo}
                </p>
              </div>
            </Card>
          )}
        </div>
      )}

      {activeTab === 'attendance' && (
        <Card>
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Historial de Asistencia (Últimos 30 registros)
            </h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Fecha
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Estado
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Notas
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {student.attendances.map((attendance: any) => (
                    <tr key={attendance.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(attendance.date).toLocaleDateString('es-CL')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(attendance.status)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {attendance.notes || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {student.attendances.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No hay registros de asistencia
                </div>
              )}
            </div>
          </div>
        </Card>
      )}

      {activeTab === 'payments' && (
        <Card>
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Historial de Pagos (Últimos 12 meses)
            </h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Período
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Monto
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Estado
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Fecha de Pago
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                      Método
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {student.payments.map((payment: any) => (
                    <tr key={payment.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {payment.month}/{payment.year}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                        {formatCurrency(payment.amount)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(payment.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {payment.paymentDate
                          ? new Date(payment.paymentDate).toLocaleDateString('es-CL')
                          : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {payment.paymentMethod || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {student.payments.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No hay registros de pagos
                </div>
              )}
            </div>
          </div>
        </Card>
      )}

      {activeTab === 'evaluations' && (
        <Card>
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Historial de Evaluaciones (Últimas 10)
            </h3>
            <div className="space-y-4">
              {student.evaluations.map((evaluation: any) => {
                const average =
                  (evaluation.technical +
                    evaluation.tactical +
                    evaluation.physical +
                    evaluation.psychological) /
                  4;
                return (
                  <div
                    key={evaluation.id}
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {new Date(evaluation.date).toLocaleDateString('es-CL')}
                        </p>
                        <p className="text-xs text-gray-500">
                          Evaluado por: {evaluation.coach.name}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-500">Promedio</p>
                        <p className={`text-2xl font-bold ${getScoreColor(average)}`}>
                          {average.toFixed(1)}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                      <div>
                        <p className="text-xs text-gray-500">Técnico</p>
                        <p className={`text-lg font-semibold ${getScoreColor(evaluation.technical)}`}>
                          {evaluation.technical}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Táctico</p>
                        <p className={`text-lg font-semibold ${getScoreColor(evaluation.tactical)}`}>
                          {evaluation.tactical}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Físico</p>
                        <p className={`text-lg font-semibold ${getScoreColor(evaluation.physical)}`}>
                          {evaluation.physical}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Psicológico</p>
                        <p className={`text-lg font-semibold ${getScoreColor(evaluation.psychological)}`}>
                          {evaluation.psychological}
                        </p>
                      </div>
                    </div>

                    {evaluation.comments && (
                      <div className="bg-gray-50 rounded p-3">
                        <p className="text-xs font-medium text-gray-700 mb-1">Comentarios:</p>
                        <p className="text-sm text-gray-600">{evaluation.comments}</p>
                      </div>
                    )}
                  </div>
                );
              })}
              {student.evaluations.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No hay evaluaciones registradas
                </div>
              )}
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};
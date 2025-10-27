// src/components/reports/ReportsDashboard.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

interface Stats {
  general: {
    totalStudents: number;
    totalUsers: number;
    totalCoaches: number;
    totalParents: number;
  };
  studentsByCategory: Array<{ category: string; count: number }>;
  attendance: {
    rate: string;
    total: number;
    present: number;
  };
  payments: {
    total: number;
    paid: number;
    totalRevenue: number;
    pendingRevenue: number;
  };
  evaluations: {
    average: string;
    total: number;
  };
  trends: {
    attendance: Array<{ month: number; year: number; rate: string }>;
    revenue: Array<{ month: number; year: number; total: number }>;
  };
}

export const ReportsDashboard: React.FC = () => {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/reports/stats');
      if (!response.ok) throw new Error('Error al cargar estadísticas');
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error('Error:', error);
      alert('Error al cargar las estadísticas');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
    }).format(amount);
  };

  const monthNames = [
    'Ene',
    'Feb',
    'Mar',
    'Abr',
    'May',
    'Jun',
    'Jul',
    'Ago',
    'Sep',
    'Oct',
    'Nov',
    'Dic',
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">Cargando estadísticas...</div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-red-500">Error al cargar las estadísticas</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Reportes y Estadísticas</h1>
        <div className="space-x-2">
          <Button variant="outline" onClick={() => window.print()}>
            🖨️ Imprimir
          </Button>
          <Button onClick={() => alert('Función de exportación en desarrollo')}>
            📊 Exportar
          </Button>
        </div>
      </div>

      {/* Estadísticas Generales */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Resumen General</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Estudiantes Activos</p>
                <p className="text-3xl font-bold text-primary-600">
                  {stats.general.totalStudents}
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
                <p className="text-sm text-gray-500">Entrenadores</p>
                <p className="text-3xl font-bold text-blue-600">
                  {stats.general.totalCoaches}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-2xl">⚽</span>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Apoderados</p>
                <p className="text-3xl font-bold text-green-600">
                  {stats.general.totalParents}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <span className="text-2xl">👨‍👩‍👧</span>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Usuarios</p>
                <p className="text-3xl font-bold text-purple-600">
                  {stats.general.totalUsers}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <span className="text-2xl">🔐</span>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Estudiantes por Categoría */}
      <Card>
        <div className="p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Estudiantes por Categoría
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.studentsByCategory.map((cat) => (
              <div
                key={cat.category}
                className="bg-gray-50 rounded-lg p-4 text-center"
              >
                <p className="text-2xl font-bold text-primary-600">{cat.count}</p>
                <p className="text-sm text-gray-600 mt-1">{cat.category}</p>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Métricas del Mes Actual */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Métricas del Mes Actual
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Asistencia</h3>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-500">Tasa de Asistencia</p>
                <p className="text-4xl font-bold text-primary-600">
                  {stats.attendance.rate}%
                </p>
              </div>
              <div className="pt-3 border-t border-gray-200">
                <p className="text-sm text-gray-500">
                  {stats.attendance.present} presentes de {stats.attendance.total} registros
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Pagos</h3>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-500">Ingresos del Mes</p>
                <p className="text-3xl font-bold text-green-600">
                  {formatCurrency(stats.payments.totalRevenue)}
                </p>
              </div>
              <div className="pt-3 border-t border-gray-200">
                <p className="text-sm text-gray-500">
                  {stats.payments.paid} de {stats.payments.total} pagos realizados
                </p>
                <p className="text-sm text-yellow-600 mt-1">
                  Pendiente: {formatCurrency(stats.payments.pendingRevenue)}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Evaluaciones</h3>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-500">Promedio General</p>
                <p className="text-4xl font-bold text-blue-600">
                  {stats.evaluations.average}
                </p>
              </div>
              <div className="pt-3 border-t border-gray-200">
                <p className="text-sm text-gray-500">
                  {stats.evaluations.total} evaluaciones realizadas
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Tendencias */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Tendencia de Asistencia (Últimos 6 meses)
            </h2>
            <div className="space-y-2">
              {stats.trends.attendance.map((trend, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <span className="text-sm font-medium text-gray-700">
                    {monthNames[trend.month - 1]} {trend.year}
                  </span>
                  <div className="flex items-center space-x-3">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-primary-600 h-2 rounded-full"
                        style={{ width: `${trend.rate}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-bold text-primary-600 w-12 text-right">
                      {trend.rate}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card>
          <div className="p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Tendencia de Ingresos (Últimos 6 meses)
            </h2>
            <div className="space-y-2">
              {stats.trends.revenue.map((trend, index) => {
                const maxRevenue = Math.max(...stats.trends.revenue.map((r) => r.total));
                const percentage = (trend.total / maxRevenue) * 100;
                return (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <span className="text-sm font-medium text-gray-700">
                      {monthNames[trend.month - 1]} {trend.year}
                    </span>
                    <div className="flex items-center space-x-3">
                      <div className="w-32 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-green-600 h-2 rounded-full"
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                      <span className="text-sm font-bold text-green-600 w-24 text-right">
                        {formatCurrency(trend.total)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};
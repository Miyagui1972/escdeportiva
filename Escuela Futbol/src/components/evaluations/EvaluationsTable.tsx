// src/components/evaluations/EvaluationsTable.tsx
'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EvaluationModal } from './EvaluationModal';

interface Evaluation {
  id: string;
  date: Date;
  technical: number;
  tactical: number;
  physical: number;
  psychological: number;
  comments: string | null;
  student: {
    id: string;
    firstName: string;
    lastName: string;
    category: string;
  };
  coach: {
    id: string;
    name: string;
  };
}

interface Student {
  id: string;
  firstName: string;
  lastName: string;
  category: string;
}

interface EvaluationsTableProps {
  initialEvaluations: Evaluation[];
  students: Student[];
  userRole: string;
}

export const EvaluationsTable: React.FC<EvaluationsTableProps> = ({
  initialEvaluations,
  students,
  userRole,
}) => {
  const [evaluations, setEvaluations] = useState(initialEvaluations);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEvaluation, setSelectedEvaluation] = useState<Evaluation | null>(null);

  const handleEdit = (evaluation: Evaluation) => {
    setSelectedEvaluation(evaluation);
    setIsModalOpen(true);
  };

  const handleCreate = () => {
    setSelectedEvaluation(null);
    setIsModalOpen(true);
  };

  const handleSave = async (data: any) => {
    try {
      const url = selectedEvaluation
        ? `/api/evaluations/${selectedEvaluation.id}`
        : '/api/evaluations';
      const method = selectedEvaluation ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error('Error al guardar');

      const { evaluation } = await response.json();

      if (selectedEvaluation) {
        setEvaluations(evaluations.map((e) => (e.id === evaluation.id ? evaluation : e)));
      } else {
        setEvaluations([evaluation, ...evaluations]);
      }

      setIsModalOpen(false);
    } catch (error) {
      console.error('Error:', error);
      alert('Error al guardar la evaluación');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar esta evaluación?')) return;

    try {
      const response = await fetch(`/api/evaluations/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Error al eliminar');

      setEvaluations(evaluations.filter((e) => e.id !== id));
    } catch (error) {
      console.error('Error:', error);
      alert('Error al eliminar la evaluación');
    }
  };

  const calculateAverage = (evaluation: Evaluation) => {
    return (
      (evaluation.technical +
        evaluation.tactical +
        evaluation.physical +
        evaluation.psychological) /
      4
    ).toFixed(1);
  };

  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-green-600';
    if (score >= 6) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-900">Evaluaciones</h2>
        {['ADMIN', 'COACH'].includes(userRole) && (
          <Button onClick={handleCreate}>+ Nueva Evaluación</Button>
        )}
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Fecha
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Estudiante
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Entrenador
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                  Técnico
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                  Táctico
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                  Físico
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                  Psicológico
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                  Promedio
                </th>
                {['ADMIN', 'COACH'].includes(userRole) && (
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                    Acciones
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {evaluations.map((evaluation) => {
                const average = parseFloat(calculateAverage(evaluation));
                return (
                  <tr key={evaluation.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(evaluation.date).toLocaleDateString('es-CL')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {evaluation.student.firstName} {evaluation.student.lastName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {evaluation.coach.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-semibold">
                      <span className={getScoreColor(evaluation.technical)}>
                        {evaluation.technical}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-semibold">
                      <span className={getScoreColor(evaluation.tactical)}>
                        {evaluation.tactical}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-semibold">
                      <span className={getScoreColor(evaluation.physical)}>
                        {evaluation.physical}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-semibold">
                      <span className={getScoreColor(evaluation.psychological)}>
                        {evaluation.psychological}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center text-lg font-bold">
                      <span className={getScoreColor(average)}>{average}</span>
                    </td>
                    {['ADMIN', 'COACH'].includes(userRole) && (
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                        <button
                          onClick={() => handleEdit(evaluation)}
                          className="text-primary-600 hover:text-primary-900"
                        >
                          Ver/Editar
                        </button>
                        {userRole === 'ADMIN' && (
                          <button
                            onClick={() => handleDelete(evaluation.id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            Eliminar
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>

          {evaluations.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No se encontraron evaluaciones
            </div>
          )}
        </div>
      </Card>

      {isModalOpen && (
        <EvaluationModal
          evaluation={selectedEvaluation}
          students={students}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSave}
          userRole={userRole}
        />
      )}
    </div>
  );
};
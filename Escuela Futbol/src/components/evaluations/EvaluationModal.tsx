// src/components/evaluations/EvaluationModal.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

interface EvaluationModalProps {
  evaluation: any;
  students: Array<{ id: string; firstName: string; lastName: string }>;
  onClose: () => void;
  onSave: (data: any) => void;
  userRole: string;
}

export const EvaluationModal: React.FC<EvaluationModalProps> = ({
  evaluation,
  students,
  onClose,
  onSave,
  userRole,
}) => {
  const [formData, setFormData] = useState({
    studentId: '',
    date: new Date().toISOString().split('T')[0],
    technical: 5,
    tactical: 5,
    physical: 5,
    psychological: 5,
    comments: '',
  });

  useEffect(() => {
    if (evaluation) {
      setFormData({
        studentId: evaluation.student.id,
        date: new Date(evaluation.date).toISOString().split('T')[0],
        technical: evaluation.technical,
        tactical: evaluation.tactical,
        physical: evaluation.physical,
        psychological: evaluation.psychological,
        comments: evaluation.comments || '',
      });
    }
  }, [evaluation]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const isReadOnly = userRole === 'PARENT';

  const average = (
    (formData.technical + formData.tactical + formData.physical + formData.psychological) /
    4
  ).toFixed(1);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-2xl font-bold text-gray-900">
            {isReadOnly ? 'Ver Evaluación' : evaluation ? 'Editar Evaluación' : 'Nueva Evaluación'}
          </h3>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Estudiante <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.studentId}
                onChange={(e) =>
                  setFormData({ ...formData, studentId: e.target.value })
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                required
                disabled={!!evaluation || isReadOnly}
              >
                <option value="">Seleccionar...</option>
                {students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.firstName} {student.lastName}
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="Fecha"
              type="date"
              value={formData.date}
              onChange={(e) =>
                setFormData({ ...formData, date: e.target.value })
              }
              required
              disabled={isReadOnly}
            />
          </div>

          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-gray-900">Calificaciones (1-10)</h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Técnico: <span className="text-primary-600 font-bold">{formData.technical}</span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={formData.technical}
                  onChange={(e) =>
                    setFormData({ ...formData, technical: parseInt(e.target.value) })
                  }
                  className="w-full"
                  disabled={isReadOnly}
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>1</span>
                  <span>10</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Táctico: <span className="text-primary-600 font-bold">{formData.tactical}</span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={formData.tactical}
                  onChange={(e) =>
                    setFormData({ ...formData, tactical: parseInt(e.target.value) })
                  }
                  className="w-full"
                  disabled={isReadOnly}
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>1</span>
                  <span>10</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Físico: <span className="text-primary-600 font-bold">{formData.physical}</span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={formData.physical}
                  onChange={(e) =>
                    setFormData({ ...formData, physical: parseInt(e.target.value) })
                  }
                  className="w-full"
                  disabled={isReadOnly}
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>1</span>
                  <span>10</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Psicológico: <span className="text-primary-600 font-bold">{formData.psychological}</span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={formData.psychological}
                  onChange={(e) =>
                    setFormData({ ...formData, psychological: parseInt(e.target.value) })
                  }
                  className="w-full"
                  disabled={isReadOnly}
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>1</span>
                  <span>10</span>
                </div>
              </div>
            </div>

            <div className="bg-primary-50 p-4 rounded-lg">
              <p className="text-sm text-gray-700">
                Promedio General: <span className="text-2xl font-bold text-primary-600">{average}</span>
              </p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Comentarios
            </label>
            <textarea
              value={formData.comments}
              onChange={(e) =>
                setFormData({ ...formData, comments: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              rows={4}
              placeholder="Observaciones, fortalezas, áreas de mejora..."
              disabled={isReadOnly}
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button type="button" variant="ghost" onClick={onClose}>
              {isReadOnly ? 'Cerrar' : 'Cancelar'}
            </Button>
            {!isReadOnly && <Button type="submit">Guardar</Button>}
          </div>
        </form>
      </div>
    </div>
  );
};
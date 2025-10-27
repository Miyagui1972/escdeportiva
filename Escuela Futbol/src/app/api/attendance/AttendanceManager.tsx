// src/components/attendance/AttendanceManager.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';

interface Student {
  id: string;
  firstName: string;
  lastName: string;
  category: string;
}

interface AttendanceRecord {
  studentId: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';
  notes: string;
}

interface AttendanceManagerProps {
  students: Student[];
}

export const AttendanceManager: React.FC<AttendanceManagerProps> = ({ students }) => {
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [attendances, setAttendances] = useState<Record<string, AttendanceRecord>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  useEffect(() => {
    loadAttendances();
  }, [selectedDate]);

  const loadAttendances = async () => {
    try {
      const response = await fetch(`/api/attendance?date=${selectedDate}`);
      if (!response.ok) throw new Error('Error al cargar asistencias');

      const { attendances: data } = await response.json();

      const attendanceMap: Record<string, AttendanceRecord> = {};
      data.forEach((att: any) => {
        attendanceMap[att.studentId] = {
          studentId: att.studentId,
          status: att.status,
          notes: att.notes || '',
        };
      });

      setAttendances(attendanceMap);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleStatusChange = (studentId: string, status: AttendanceRecord['status']) => {
    setAttendances({
      ...attendances,
      [studentId]: {
        studentId,
        status,
        notes: attendances[studentId]?.notes || '',
      },
    });
  };

  const handleNotesChange = (studentId: string, notes: string) => {
    setAttendances({
      ...attendances,
      [studentId]: {
        ...attendances[studentId],
        studentId,
        status: attendances[studentId]?.status || 'ABSENT',
        notes,
      },
    });
  };

  const handleSave = async () => {
    setIsLoading(true);
    setMessage(null);

    try {
      const attendanceList = Object.values(attendances);

      const response = await fetch('/api/attendance/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: selectedDate,
          attendances: attendanceList,
        }),
      });

      if (!response.ok) throw new Error('Error al guardar asistencias');

      setMessage({ type: 'success', text: 'Asistencias guardadas correctamente' });
    } catch (error) {
      console.error('Error:', error);
      setMessage({ type: 'error', text: 'Error al guardar las asistencias' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkAll = (status: AttendanceRecord['status']) => {
    const newAttendances: Record<string, AttendanceRecord> = {};
    filteredStudents.forEach((student) => {
      newAttendances[student.id] = {
        studentId: student.id,
        status,
        notes: attendances[student.id]?.notes || '',
      };
    });
    setAttendances({ ...attendances, ...newAttendances });
  };

  const categories = ['ALL', 'SUB_8', 'SUB_10', 'SUB_12', 'SUB_14', 'SUB_16', 'SUB_18'];

  const filteredStudents = students.filter(
    (student) => selectedCategory === 'ALL' || student.category === selectedCategory
  );

  const stats = {
    present: Object.values(attendances).filter((a) => a.status === 'PRESENT').length,
    absent: Object.values(attendances).filter((a) => a.status === 'ABSENT').length,
    late: Object.values(attendances).filter((a) => a.status === 'LATE').length,
    excused: Object.values(attendances).filter((a) => a.status === 'EXCUSED').length,
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold text-gray-900">Control de Asistencia</h2>
      </div>

      {message && (
        <Alert type={message.type} onClose={() => setMessage(null)}>
          {message.text}
        </Alert>
      )}

      <Card>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Fecha
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Categoría
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'ALL' ? 'Todas las categorías' : cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          <Button size="sm" onClick={() => handleMarkAll('PRESENT')}>
            Marcar Todos Presentes
          </Button>
          <Button size="sm" variant="secondary" onClick={() => handleMarkAll('ABSENT')}>
            Marcar Todos Ausentes
          </Button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-green-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Presentes</p>
            <p className="text-2xl font-bold text-green-600">{stats.present}</p>
          </div>
          <div className="bg-red-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Ausentes</p>
            <p className="text-2xl font-bold text-red-600">{stats.absent}</p>
          </div>
          <div className="bg-yellow-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Tarde</p>
            <p className="text-2xl font-bold text-yellow-600">{stats.late}</p>
          </div>
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Justificados</p>
            <p className="text-2xl font-bold text-blue-600">{stats.excused}</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Estudiante
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Categoría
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
              {filteredStudents.map((student) => {
                const attendance = attendances[student.id];
                return (
                  <tr key={student.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {student.firstName} {student.lastName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {student.category}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <select
                        value={attendance?.status || 'ABSENT'}
                        onChange={(e) =>
                          handleStatusChange(
                            student.id,
                            e.target.value as AttendanceRecord['status']
                          )
                        }
                        className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                      >
                        <option value="PRESENT">Presente</option>
                        <option value="ABSENT">Ausente</option>
                        <option value="LATE">Tarde</option>
                        <option value="EXCUSED">Justificado</option>
                      </select>
                    </td>
                    <td className="px-6 py-4">
                      <input
                        type="text"
                        value={attendance?.notes || ''}
                        onChange={(e) => handleNotesChange(student.id, e.target.value)}
                        placeholder="Notas opcionales..."
                        className="w-full px-3 py-1 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex justify-end">
          <Button onClick={handleSave} isLoading={isLoading}>
            Guardar Asistencias
          </Button>
        </div>
      </Card>
    </div>
  );
};
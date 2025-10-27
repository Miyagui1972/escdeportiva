// src/components/notifications/NotificationsPage.tsx
'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useRouter } from 'next/navigation';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  link: string | null;
  createdAt: Date;
}

interface NotificationsPageProps {
  initialNotifications: Notification[];
}

export const NotificationsPage: React.FC<NotificationsPageProps> = ({
  initialNotifications,
}) => {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const router = useRouter();

  const filteredNotifications =
    filter === 'unread'
      ? notifications.filter((n) => !n.isRead)
      : notifications;

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const markAsRead = async (id: string) => {
    try {
      await fetch(`/api/notifications/${id}/read`, { method: 'PUT' });
      setNotifications(
        notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
    } catch (error) {
      console.error('Error al marcar notificación:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      await fetch('/api/notifications/read-all', { method: 'PUT' });
      setNotifications(notifications.map((n) => ({ ...n, isRead: true })));
    } catch (error) {
      console.error('Error al marcar todas las notificaciones:', error);
    }
  };

  const deleteNotification = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar esta notificación?')) return;

    try {
      await fetch(`/api/notifications/${id}`, { method: 'DELETE' });
      setNotifications(notifications.filter((n) => n.id !== id));
    } catch (error) {
      console.error('Error al eliminar notificación:', error);
    }
  };

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.isRead) {
      markAsRead(notification.id);
    }
    if (notification.link) {
      router.push(notification.link);
    }
  };

  const getNotificationIcon = (type: string) => {
    const icons: Record<string, string> = {
      INFO: 'ℹ️',
      WARNING: '⚠️',
      SUCCESS: '✅',
      ERROR: '❌',
      PAYMENT: '💰',
      ATTENDANCE: '📊',
      EVALUATION: '⭐',
    };
    return icons[type] || 'ℹ️';
  };

  const getNotificationColor = (type: string) => {
    const colors: Record<string, string> = {
      INFO: 'bg-blue-50 border-blue-200',
      WARNING: 'bg-yellow-50 border-yellow-200',
      SUCCESS: 'bg-green-50 border-green-200',
      ERROR: 'bg-red-50 border-red-200',
      PAYMENT: 'bg-purple-50 border-purple-200',
      ATTENDANCE: 'bg-indigo-50 border-indigo-200',
      EVALUATION: 'bg-pink-50 border-pink-200',
    };
    return colors[type] || 'bg-gray-50 border-gray-200';
  };

  const formatDate = (date: Date) => {
    const now = new Date();
    const notifDate = new Date(date);
    const diffMs = now.getTime() - notifDate.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Ahora';
    if (diffMins < 60) return `Hace ${diffMins} min`;
    if (diffHours < 24) return `Hace ${diffHours} h`;
    if (diffDays < 7) return `Hace ${diffDays} días`;
    return notifDate.toLocaleDateString('es-CL', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Notificaciones</h1>
          <p className="text-gray-500 mt-1">
            {unreadCount > 0
              ? `Tienes ${unreadCount} notificación${unreadCount > 1 ? 'es' : ''} sin leer`
              : 'No tienes notificaciones sin leer'}
          </p>
        </div>

        <div className="flex space-x-2">
          {unreadCount > 0 && (
            <Button variant="outline" onClick={markAllAsRead}>
              Marcar todas como leídas
            </Button>
          )}
        </div>
      </div>

      <div className="flex space-x-2 border-b border-gray-200">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
            filter === 'all'
              ? 'border-primary-500 text-primary-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          Todas ({notifications.length})
        </button>
        <button
          onClick={() => setFilter('unread')}
          className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
            filter === 'unread'
              ? 'border-primary-500 text-primary-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          No leídas ({unreadCount})
        </button>
      </div>

      {filteredNotifications.length === 0 ? (
        <Card className="p-12 text-center">
          <span className="text-6xl mb-4 block">📭</span>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            No hay notificaciones
          </h3>
          <p className="text-gray-500">
            {filter === 'unread'
              ? 'No tienes notificaciones sin leer'
              : 'Aún no tienes notificaciones'}
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredNotifications.map((notification) => (
            <Card
              key={notification.id}
              className={`p-6 hover:shadow-md transition-shadow ${
                !notification.isRead ? 'border-l-4 border-l-primary-500' : ''
              }`}
            >
              <div className="flex items-start space-x-4">
                <div
                  className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center border-2 ${getNotificationColor(
                    notification.type
                  )}`}
                >
                  <span className="text-2xl">
                    {getNotificationIcon(notification.type)}
                  </span>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3
                          className={`text-lg font-semibold text-gray-900 ${
                            !notification.isRead ? 'font-bold' : ''
                          }`}
                        >
                          {notification.title}
                        </h3>
                        {!notification.isRead && (
                          <span className="w-2 h-2 bg-primary-600 rounded-full"></span>
                        )}
                      </div>
                      <p className="text-gray-700 mb-2">{notification.message}</p>
                      <p className="text-sm text-gray-400">
                        {formatDate(notification.createdAt)}
                      </p>
                    </div>

                    <div className="flex flex-col space-y-2">
                      {notification.link && (
                        <button
                          onClick={() => handleNotificationClick(notification)}
                          className="text-sm text-primary-600 hover:text-primary-800 font-medium whitespace-nowrap"
                        >
                          Ver detalles →
                        </button>
                      )}
                      {!notification.isRead && (
                        <button
                          onClick={() => markAsRead(notification.id)}
                          className="text-sm text-gray-600 hover:text-gray-800 whitespace-nowrap"
                        >
                          Marcar como leída
                        </button>
                      )}
                      <button
                        onClick={() => deleteNotification(notification.id)}
                        className="text-sm text-red-600 hover:text-red-800 whitespace-nowrap"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
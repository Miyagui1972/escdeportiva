// src/components/layout/Sidebar.tsx
'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface MenuItem {
  href: string;
  label: string;
  icon: string;
  roles: string[];
}

const menuItems: MenuItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: '📊', roles: ['ADMIN', 'COACH', 'PARENT'] },
  { href: '/students', label: 'Estudiantes', icon: '👥', roles: ['ADMIN', 'COACH'] },
  { href: '/attendance', label: 'Asistencia', icon: '📋', roles: ['ADMIN', 'COACH'] },
  { href: '/payments', label: 'Pagos', icon: '💰', roles: ['ADMIN', 'PARENT'] },
  { href: '/evaluations', label: 'Evaluaciones', icon: '📈', roles: ['ADMIN', 'COACH', 'PARENT'] },
  { href: '/users', label: 'Usuarios', icon: '👤', roles: ['ADMIN'] },
];

interface SidebarProps {
  userRole: string;
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ userRole, isOpen, onClose }) => {
  const pathname = usePathname();

  const filteredItems = menuItems.filter(item => item.roles.includes(userRole));

  return (
    <>
      {/* Overlay para móvil */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-30
          w-64 bg-gray-900 text-white
          transform transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
        aria-label="Menú de navegación principal"
      >
        <div className="flex items-center justify-between p-6 border-b border-gray-800">
          <h1 className="text-2xl font-bold">🐺 Lobeznos</h1>
          <button
            onClick={onClose}
            className="lg:hidden text-gray-400 hover:text-white"
            aria-label="Cerrar menú"
          >
            ✕
          </button>
        </div>

        <nav className="p-4">
          <ul className="space-y-2">
            {filteredItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`
                      flex items-center px-4 py-3 rounded-lg transition-colors
                      ${isActive
                        ? 'bg-primary-600 text-white'
                        : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                      }
                    `}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={onClose}
                  >
                    <span className="text-xl mr-3" aria-hidden="true">{item.icon}</span>
                    <span className="font-medium">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>
    </>
  );
};
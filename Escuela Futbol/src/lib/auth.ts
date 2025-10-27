/**
 * Authentication Utilities
 * Funciones para manejo de autenticación, JWT y contraseñas
 */

import { SignJWT, jwtVerify } from 'jose';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'fallback-secret-change-in-production'
);

export interface JWTPayload {
  userId: string;
  escuelaId: string;
  rol: string;
  rut: string;
  nombreCorto: string;
}

/**
 * Hash de contraseña con bcrypt
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

/**
 * Verificar contraseña contra hash
 */
export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/**
 * Crear token JWT
 */
export async function createToken(payload: JWTPayload): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(JWT_SECRET);
}

/**
 * Verificar y decodificar token JWT
 */
export async function verifyToken(token: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as unknown as JWTPayload;
  } catch (error) {
    console.error('Error verifying token:', error);
    return null;
  }
}

/**
 * Obtener sesión actual desde cookies
 */
export async function getSession(): Promise<JWTPayload | null> {
  const cookieStore = cookies();
  const token = cookieStore.get('token')?.value;

  if (!token) {
    return null;
  }

  return verifyToken(token);
}

/**
 * Validar formato de RUT chileno
 */
export function validateRUT(rut: string): boolean {
  // Remover puntos y guión
  const cleanRUT = rut.replace(/\./g, '').replace(/-/g, '');

  // Verificar formato básico
  if (!/^\d{7,8}[0-9Kk]$/.test(cleanRUT)) {
    return false;
  }

  // Separar número y dígito verificador
  const rutNumber = cleanRUT.slice(0, -1);
  const verifier = cleanRUT.slice(-1).toUpperCase();

  // Calcular dígito verificador
  let sum = 0;
  let multiplier = 2;

  for (let i = rutNumber.length - 1; i >= 0; i--) {
    sum += parseInt(rutNumber[i]) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }

  const expectedVerifier = 11 - (sum % 11);
  const calculatedVerifier =
    expectedVerifier === 11 ? '0' : expectedVerifier === 10 ? 'K' : String(expectedVerifier);

  return verifier === calculatedVerifier;
}

/**
 * Formatear RUT (12345678-9)
 */
export function formatRUT(rut: string): string {
  const cleanRUT = rut.replace(/\./g, '').replace(/-/g, '');
  const rutNumber = cleanRUT.slice(0, -1);
  const verifier = cleanRUT.slice(-1);
  return `${rutNumber}-${verifier}`;
}

/**
 * Verificar permisos según rol y módulo
 */
export function hasPermission(rol: string, modulo: string, accion: 'read' | 'write'): boolean {
  const permissions: Record<string, Record<string, string[]>> = {
    COORDINADOR: {
      read: ['*'],
      write: ['*'],
    },
    PROFESOR: {
      read: [
        'emergencias',
        'recursos-humanos',
        'alumnos',
        'alineaciones',
        'asistencias',
        'objetivos',
        'evaluaciones',
        'campeonatos',
        'calendario',
      ],
      write: [
        'alumnos',
        'alineaciones',
        'asistencias',
        'objetivos',
        'evaluaciones',
      ],
    },
    NO_PROFESOR: {
      read: [
        'emergencias',
        'recursos-humanos',
        'alumnos',
        'finanzas',
        'asistencias',
        'calendario',
      ],
      write: ['finanzas', 'asistencias'],
    },
    ALUMNO: {
      read: ['perfil', 'asistencias', 'evaluaciones', 'objetivos', 'finanzas', 'calendario'],
      write: [],
    },
  };

  const rolPermissions = permissions[rol];
  if (!rolPermissions) return false;

  const allowedModules = rolPermissions[accion];
  if (!allowedModules) return false;

  return allowedModules.includes('*') || allowedModules.includes(modulo);
}
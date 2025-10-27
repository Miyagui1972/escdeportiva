/**
 * TypeScript Types and Interfaces
 * Tipos globales de la aplicación
 */

import { RolUsuario, TipoEvento, EstadoEvento, TipoObjetivo, TipoTransaccion } from '@prisma/client';

// ============================================
// USUARIO Y ROLES
// ============================================

export interface Usuario {
  id: string;
  escuelaId: string;
  rut: string;
  nombres: string;
  apellidos: string;
  nombreCorto: string;
  fechaNacimiento: Date;
  telefono: string[];
  email: string[];
  direccion: Direccion;
  foto?: string;
  rol: RolUsuario;
  activo: boolean;
  fechaIngreso: Date;
}

export interface Direccion {
  calle: string;
  numero: string;
  depto?: string;
  comuna: string;
  region: string;
}

// ============================================
// ALUMNO
// ============================================

export interface Alumno extends Usuario {
  apodo?: string;
  categoria: string;
  apoderadoId: string;
  caracteristicasFisicas: CaracteristicasFisicas;
  caracteristicasPosicionales: CaracteristicasPosicionales;
  datosSalud: DatosSalud;
  modalidadPago: ModalidadPago;
  estadoPago: EstadoPago;
  puntajeDeportivo: number;
  ultimaEvaluacionFisica?: Date;
  ultimaEvaluacionDeportiva?: Date;
}

export interface CaracteristicasFisicas {
  peso: number; // kg
  altura: number; // metros
  piernaHabil: 'DERECHO' | 'IZQUIERDO' | 'AMBAS';
  tallaCamiseta: string;
  tallaPantalon: string;
  largoPie: number; // cm
}

export interface CaracteristicasPosicionales {
  posicionPrincipal: string;
  posicionesSecundarias: string[];
  modalidades: {
    futbol11: string[];
    futbol9: string[];
    futbol7: string[];
    futbol5: string[];
  };
}

export interface DatosSalud {
  centroSalud: {
    nombre: string;
    ubicacionGoogleMaps: string;
  };
  alergias?: string;
  condicionesPreexistentes?: string;
  lesiones?: string;
  electrocardiograma?: {
    fecha: Date;
    archivo?: string;
  };
  seguroEscolar: boolean;
}

export type ModalidadPago = 'MATRICULA' | 'POR_CLASE' | 'MENSUAL' | 'SEMESTRAL';

export interface EstadoPago {
  matricula: 'SIN_DEUDA' | 'PENDIENTE';
  pagos: PagoDetalle[];
}

export interface PagoDetalle {
  fecha: Date;
  monto: number;
  concepto: string;
  metodoPago: string;
}

// ============================================
// APODERADO
// ============================================

export interface Apoderado {
  id: string;
  usuarioId?: string;
  nombres: string;
  apellidos: string;
  rut: string;
  fechaNacimiento: Date;
  direccion: Direccion;
  telefono: string[];
  email: string[];
  relacionConAlumno: string;
  otroContacto?: {
    nombre: string;
    telefono: string;
  };
  alumnosACargo: string[];
}

// ============================================
// PROFESOR Y NO PROFESOR
// ============================================

export interface Profesor extends Usuario {
  categoriasACargo: string[];
  datosAcademicos: {
    titulos: Titulo[];
  };
  contactoEmergencia: ContactoEmergencia;
  centroSalud: CentroSalud;
  asistenciaEntrenamientos: number;
  asistenciaAmistosos: number;
  asistenciaCampeonatos: number;
}

export interface NoProfesor extends Usuario {
  cargo: string;
  contactoEmergencia: ContactoEmergencia;
  centroSalud: CentroSalud;
  asistenciaEntrenamientos: number;
  asistenciaAmistosos: number;
  asistenciaCampeonatos: number;
}

export interface Titulo {
  titulo: string;
  institucion: string;
  anoTitulacion: number;
}

export interface ContactoEmergencia {
  nombre: string;
  telefono: string;
}

export interface CentroSalud {
  nombre: string;
  ubicacionGoogleMaps: string;
}

// ============================================
// EVENTOS Y ASISTENCIAS
// ============================================

export interface Evento {
  id: string;
  escuelaId: string;
  tipo: TipoEvento;
  descripcion: string;
  fecha: Date;
  hora: string;
  lugar?: string;
  categorias: string[];
  configuracion: ConfiguracionEvento;
  creadorId: string;
  estado: EstadoEvento;
}

export interface ConfiguracionEvento {
  tipoCancha?: 'COMPLETA' | 'MEDIA' | 'CUARTO';
  jugadoresPorLado?: number;
  numeroEquipos?: number;
  campeonatoId?: string;
  plantelId?: string;
  rival?: string;
}

export interface Asistencia {
  id: string;
  eventoId: string;
  usuarioId?: string;
  presente: boolean;
  fecha: Date;
  pagoRegistrado?: {
    monto: number;
    fecha: Date;
  };
  esInvitado: boolean;
  datosInvitado?: {
    nombre: string;
    categoria?: string;
  };
}

// ============================================
// EVALUACIONES
// ============================================

export interface EvaluacionFisica {
  id: string;
  alumnoId: string;
  evaluadorId: string;
  fecha: Date;
  testAgilidad: TestAgilidad;
  testVelocidad15m: TestVelocidad;
  testSaltabilidadVertical: TestSalto;
  testSaltoHorizontal: TestSalto;
  puntajeTotal: number;
  observaciones?: string;
}

export interface TestAgilidad {
  postura1: boolean;
  postura2: boolean;
  postura3: boolean;
  postura4: boolean;
  postura5: boolean;
  postura6: boolean;
  postura7: boolean;
  postura8: boolean;
  postura9: boolean;
  postura10: boolean;
  puntaje: number;
}

export interface TestVelocidad {
  tiempo: number; // segundos
  puntaje: number;
}

export interface TestSalto {
  distancia: number; // cm o altura
  puntaje: number;
}

export interface EvaluacionDeportiva {
  id: string;
  alumnoId: string;
  evaluadorId: string;
  fecha: Date;
  criterios: CriteriosDeportivos;
  puntajeTotal: number;
  posicionesPreferentes: string[];
  observaciones?: string;
}

export interface CriteriosDeportivos {
  tecnica: number; // 1-5
  fuerza: number; // 1-5
  ataque: number; // 1-5
  defensa: number; // 1-5
  resistencia: number; // 1-5
  velocidad: number; // 1-5
}

// ============================================
// OBJETIVOS INDIVIDUALES
// ============================================

export interface ObjetivoIndividual {
  id: string;
  alumnoId: string;
  profesorId: string;
  tipo: TipoObjetivo;
  objetivoFinal: string;
  objetivoInicial: string;
  objetivosIntermedios: string[];
  progreso: number; // 0-100
  completado: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================
// ALINEACIONES
// ============================================

export interface Alineacion {
  id: string;
  eventoId: string;
  creadorId: string;
  tipo: string;
  tipoCancha: string;
  jugadoresPorLado: number;
  formacion: string;
  equipos?: Equipo[];
  titulares?: JugadorEnAlineacion[];
  suplentes?: JugadorEnAlineacion[];
  considerarAsistencia: boolean;
}

export interface Equipo {
  numero: number;
  jugadores: JugadorEnAlineacion[];
}

export interface JugadorEnAlineacion {
  alumnoId: string;
  posicion: string;
  numero?: number;
}

// ============================================
// CAMPEONATOS
// ============================================

export interface Campeonato {
  id: string;
  escuelaId: string;
  nombre: string;
  categoria: string;
  fechaInicio: Date;
  fechaFin: Date;
  organizador: string;
  plantel: Plantel;
  activo: boolean;
}

export interface Plantel {
  jugadores: string[];
  cuerpoTecnico: string[];
}

export interface PartidoCampeonato {
  id: string;
  campeonatoId: string;
  fecha: Date;
  rival: string;
  resultado?: Resultado;
  estadisticas: EstadisticaJugador[];
}

export interface Resultado {
  golesAFavor: number;
  golesEnContra: number;
}

export interface EstadisticaJugador {
  alumnoId: string;
  minutosJugados: number;
  goles: number;
  asistencias: number;
  tarjetasAmarillas: number;
  tarjetasRojas: number;
}

// ============================================
// FINANZAS
// ============================================

export interface RegistroFinanciero {
  id: string;
  escuelaId: string;
  tipo: TipoTransaccion;
  categoria: string;
  concepto: string;
  monto: number;
  fecha: Date;
  mes: number;
  ano: number;
  eventoId?: string;
  alumnoId?: string;
  usuarioId?: string;
  metodoPago?: string;
  comprobante?: string;
  registradoPor: string;
}

export type CategoriaIngreso =
  | 'MATRICULAS'
  | 'PAGOS_CLASES'
  | 'PAGOS_AMISTOSOS'
  | 'PAGOS_CAMPEONATOS'
  | 'AUSPICIADORES'
  | 'DONACIONES'
  | 'VENTA_ROPA';

export type CategoriaEgreso =
  | 'IVA'
  | 'CONTADOR'
  | 'RECURSOS_HUMANOS'
  | 'CANCHAS'
  | 'ARBITROS'
  | 'EQUIPAMIENTO'
  | 'OTROS';

// ============================================
// EQUIPAMIENTO
// ============================================

export interface Equipamiento {
  id: string;
  escuelaId: string;
  tipo: string;
  descripcion: string;
  cantidad: number;
  estado: EstadoEquipamiento;
  fechaAdquisicion: Date;
  costo: number;
  ubicacion?: string;
  asignaciones?: AsignacionEquipamiento[];
}

export type EstadoEquipamiento = 'NUEVO' | 'BUENO' | 'REGULAR' | 'MALO';

export interface AsignacionEquipamiento {
  usuarioId: string;
  fecha: Date;
  cantidad: number;
  devuelto: boolean;
}

// ============================================
// API RESPONSES
// ============================================

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// ============================================
// FORM TYPES
// ============================================

export interface LoginFormData {
  escuelaId: string;
  rut: string;
  clave: string;
  recordar?: boolean;
}

export interface AlumnoFormData {
  // Datos personales
  nombres: string;
  apellidos: string;
  rut: string;
  fechaNacimiento: Date;
  apodo?: string;
  categoria: string;
  telefono: string[];
  email: string[];
  direccion: Direccion;
  foto?: string;

  // Apoderado
  apoderado: ApoderadoFormData;

  // Características físicas
  caracteristicasFisicas: CaracteristicasFisicas;

  // Características posicionales
  caracteristicasPosicionales: CaracteristicasPosicionales;

  // Datos de salud
  datosSalud: DatosSalud;

  // Financiero
  modalidadPago: ModalidadPago;
}

export interface ApoderadoFormData {
  nombres: string;
  apellidos: string;
  rut: string;
  fechaNacimiento: Date;
  telefono: string[];
  email: string[];
  direccion: Direccion;
  relacionConAlumno: string;
  otroContacto?: {
    nombre: string;
    telefono: string;
  };
}
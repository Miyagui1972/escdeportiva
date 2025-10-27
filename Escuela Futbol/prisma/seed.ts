// prisma/seed.ts
import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/lib/auth';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed de la base de datos...');

  // Limpiar datos existentes
  await prisma.attendance.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.evaluation.deleteMany();
  await prisma.student.deleteMany();
  await prisma.user.deleteMany();

  // Crear usuarios administradores
  const adminPassword = await hashPassword('Admin123!');
  const admin = await prisma.user.create({
    data: {
      email: 'admin@lobeznos.cl',
      password: adminPassword,
      name: 'Administrador Principal',
      role: 'ADMIN',
      isActive: true,
    },
  });

  // Crear entrenadores
  const coachPassword = await hashPassword('Coach123!');
  const coach1 = await prisma.user.create({
    data: {
      email: 'coach1@lobeznos.cl',
      password: coachPassword,
      name: 'Carlos Rodríguez',
      role: 'COACH',
      isActive: true,
    },
  });

  const coach2 = await prisma.user.create({
    data: {
      email: 'coach2@lobeznos.cl',
      password: coachPassword,
      name: 'María González',
      role: 'COACH',
      isActive: true,
    },
  });

  // Crear padres
  const parentPassword = await hashPassword('Parent123!');
  const parent1 = await prisma.user.create({
    data: {
      email: 'padre1@example.com',
      password: parentPassword,
      name: 'Juan Pérez',
      role: 'PARENT',
      isActive: true,
    },
  });

  const parent2 = await prisma.user.create({
    data: {
      email: 'padre2@example.com',
      password: parentPassword,
      name: 'Ana Martínez',
      role: 'PARENT',
      isActive: true,
    },
  });

  // Crear estudiantes
  const students = await Promise.all([
    prisma.student.create({
      data: {
        firstName: 'Diego',
        lastName: 'Pérez López',
        dateOfBirth: new Date('2015-03-15'),
        category: 'SUB_10',
        parentId: parent1.id,
        emergencyContact: '+56912345678',
        medicalInfo: 'Ninguna condición médica relevante',
        isActive: true,
      },
    }),
    prisma.student.create({
      data: {
        firstName: 'Sofía',
        lastName: 'Martínez Silva',
        dateOfBirth: new Date('2013-07-22'),
        category: 'SUB_12',
        parentId: parent2.id,
        emergencyContact: '+56987654321',
        medicalInfo: 'Alergia al polen',
        isActive: true,
      },
    }),
    prisma.student.create({
      data: {
        firstName: 'Mateo',
        lastName: 'Fernández Rojas',
        dateOfBirth: new Date('2016-11-08'),
        category: 'SUB_8',
        parentId: parent1.id,
        emergencyContact: '+56912345678',
        medicalInfo: 'Usa inhalador para asma',
        isActive: true,
      },
    }),
    prisma.student.create({
      data: {
        firstName: 'Valentina',
        lastName: 'Torres Muñoz',
        dateOfBirth: new Date('2014-05-30'),
        category: 'SUB_10',
        parentId: parent2.id,
        emergencyContact: '+56987654321',
        medicalInfo: 'Ninguna',
        isActive: true,
      },
    }),
  ]);

  // Crear asistencias
  const today = new Date();
  const lastWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
  
  for (const student of students) {
    await prisma.attendance.createMany({
      data: [
        {
          studentId: student.id,
          date: lastWeek,
          status: 'PRESENT',
          notes: 'Excelente participación',
        },
        {
          studentId: student.id,
          date: today,
          status: 'PRESENT',
          notes: 'Buen desempeño',
        },
      ],
    });
  }

  // Crear pagos
  for (const student of students) {
    await prisma.payment.create({
      data: {
        studentId: student.id,
        amount: 50000,
        month: new Date().getMonth() + 1,
        year: new Date().getFullYear(),
        status: 'PAID',
        paymentDate: new Date(),
        paymentMethod: 'TRANSFER',
      },
    });
  }

  // Crear evaluaciones
  for (const student of students) {
    await prisma.evaluation.create({
      data: {
        studentId: student.id,
        coachId: coach1.id,
        date: new Date(),
        technical: 8,
        tactical: 7,
        physical: 8,
        psychological: 9,
        comments: 'Jugador con gran potencial. Muestra dedicación y compromiso.',
      },
    });
  }

  console.log('✅ Seed completado exitosamente!');
  console.log('\n📧 Credenciales de acceso:');
  console.log('Admin: admin@lobeznos.cl / Admin123!');
  console.log('Entrenador: coach1@lobeznos.cl / Coach123!');
  console.log('Padre: padre1@example.com / Parent123!');
}

main()
  .catch((e) => {
    console.error('❌ Error en seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
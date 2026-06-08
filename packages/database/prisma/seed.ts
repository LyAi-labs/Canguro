/**
 * Seed de datos para desarrollo. Crea canguros verificados repartidos por Barcelona,
 * con disponibilidad, verificaciones y badges, más familias y una petición de ejemplo.
 */
import { computeTrustScore, trustLevel } from '@canguro/shared';
import { prisma, setSitterLocation } from '../src/index.js';

// Puntos reales por barrios de Barcelona.
const BCN_POINTS: Array<{ name: string; lat: number; lng: number; pc: string }> = [
  { name: 'Gràcia', lat: 41.4036, lng: 2.1561, pc: '08012' },
  { name: 'Eixample', lat: 41.3915, lng: 2.1649, pc: '08008' },
  { name: 'Sants', lat: 41.3756, lng: 2.1369, pc: '08014' },
  { name: 'Sant Andreu', lat: 41.4351, lng: 2.1903, pc: '08030' },
  { name: 'Poblenou', lat: 41.4036, lng: 2.1996, pc: '08005' },
  { name: 'Sarrià', lat: 41.4006, lng: 2.1201, pc: '08017' },
  { name: 'Horta', lat: 41.4289, lng: 2.1583, pc: '08031' },
  { name: 'Sant Cugat', lat: 41.4727, lng: 2.0863, pc: '08172' },
];

const NAMES = [
  ['Laia', 'Puig'], ['Marc', 'Soler'], ['Núria', 'Vila'], ['Pau', 'Roca'],
  ['Aina', 'Ferrer'], ['Jordi', 'Mas'], ['Carla', 'Bosch'], ['Èric', 'Camps'],
];

async function main() {
  console.log('🌱 Sembrando datos…');

  // Limpieza idempotente (orden por FKs).
  await prisma.review.deleteMany();
  await prisma.message.deleteMany();
  await prisma.conversation.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.requestApplication.deleteMany();
  await prisma.careRequest.deleteMany();
  await prisma.badge.deleteMany();
  await prisma.verification.deleteMany();
  await prisma.availability.deleteMany();
  await prisma.child.deleteMany();
  await prisma.sitterProfile.deleteMany();
  await prisma.familyProfile.deleteMany();
  await prisma.user.deleteMany();

  // Hash placeholder (= "password123", argon2 real lo genera la API). Para seed basta marcador.
  const passwordHash = '$argon2id$v=19$m=65536,t=3,p=4$seedseedseedseed$seedhashseedhashseedhashseedhash';

  // Canguros.
  for (let i = 0; i < NAMES.length; i++) {
    const [firstName, lastName] = NAMES[i]!;
    const spot = BCN_POINTS[i % BCN_POINTS.length]!;
    const verified = i < 6; // 6 verificados, 2 en proceso

    const user = await prisma.user.create({
      data: {
        email: `canguro${i + 1}@demo.canguro.lyai.es`,
        passwordHash,
        firstName,
        lastName,
        phone: `+3460000000${i}`,
        phoneVerified: true,
        emailVerified: true,
        roles: ['SITTER'],
        locale: i % 2 === 0 ? 'ca' : 'es',
      },
    });

    const completedBookings = verified ? 5 + i * 12 : 0;
    const ratingAvg = verified ? 4.5 + (i % 5) * 0.1 : 0;
    const ratingCount = verified ? 4 + i * 3 : 0;

    const score = computeTrustScore({
      emailVerified: true,
      phoneVerified: true,
      identityVerified: verified,
      criminalRecordValid: verified,
      firstAid: i % 2 === 0,
      referencesVerified: verified ? 2 : 0,
      meetGreetsCompleted: verified ? 3 + i : 0,
      completedBookings,
      ratingAvg,
      ratingCount,
      monthsActive: verified ? 6 + i : 1,
      responseRate: verified ? 0.95 : 0.5,
      cancellations: 0,
      noShows: 0,
      reports: 0,
    });

    const sitter = await prisma.sitterProfile.create({
      data: {
        userId: user.id,
        status: verified ? 'ACTIVE' : 'PENDING_VERIFICATION',
        headline: `Canguro en ${spot.name}`,
        bio: `Hola, soc ${firstName}. M'encanta cuidar nens i tinc experiència amb diferents edats.`,
        hourlyRate: 900 + i * 60, // 9,00 – 13,20 €/h
        experienceYears: 1 + (i % 8),
        ageGroups: i % 2 === 0 ? [0, 1, 3, 6] : [3, 6, 12],
        languages: i % 2 === 0 ? ['ca', 'es', 'en'] : ['es', 'ca'],
        education: i % 3 === 0 ? 'Grau en Educació Infantil' : 'Batxillerat',
        hasFirstAid: i % 2 === 0,
        attributes: i % 2 === 0 ? ['babies', 'school_pickup'] : ['homework', 'driver'],
        city: 'Barcelona',
        neighborhood: spot.name,
        postalCode: spot.pc,
        trustScore: score,
        trustLevel: trustLevel(score),
        ratingAvg,
        ratingCount,
        completedBookings,
      },
    });

    await setSitterLocation(sitter.id, spot.lat, spot.lng);

    // Disponibilidad: tardes L–V + sábados.
    await prisma.availability.createMany({
      data: [1, 2, 3, 4, 5].map((weekday) => ({
        sitterId: sitter.id,
        weekday,
        startMin: 16 * 60,
        endMin: 22 * 60,
      })),
    });
    await prisma.availability.create({
      data: { sitterId: sitter.id, weekday: 6, startMin: 10 * 60, endMin: 23 * 60 },
    });

    // Verificaciones + badges.
    if (verified) {
      await prisma.verification.createMany({
        data: [
          { sitterId: sitter.id, type: 'EMAIL', status: 'VERIFIED' },
          { sitterId: sitter.id, type: 'PHONE', status: 'VERIFIED' },
          { sitterId: sitter.id, type: 'IDENTITY', status: 'VERIFIED', provider: 'stripe_identity' },
          {
            sitterId: sitter.id,
            type: 'CRIMINAL_RECORD',
            status: 'VERIFIED',
            provider: 'mjusticia',
            issuedAt: new Date(),
            expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 90),
          },
        ],
      });
      const badges = ['verified', 'identity', 'criminal_clear'];
      if (i % 2 === 0) badges.push('first_aid', 'babies');
      if (score >= 750) badges.push('super_sitter');
      await prisma.badge.createMany({
        data: badges.map((code) => ({ sitterId: sitter.id, code })),
      });
    }
  }

  // Familias.
  const family1 = await prisma.user.create({
    data: {
      email: 'familia1@demo.canguro.lyai.es',
      passwordHash,
      firstName: 'Anna',
      lastName: 'Martí',
      phone: '+34611111111',
      phoneVerified: true,
      emailVerified: true,
      roles: ['FAMILY'],
      locale: 'ca',
      familyProfile: {
        create: {
          city: 'Barcelona',
          neighborhood: 'Gràcia',
          postalCode: '08012',
          notes: 'Dos nens, busquem canguro per les tardes.',
          children: {
            create: [
              { alias: 'Petit', birthYear: 2021, allergies: 'Fruits secs' },
              { alias: 'Gran', birthYear: 2018 },
            ],
          },
        },
      },
    },
    include: { familyProfile: true },
  });

  // Petición de ejemplo (Modo B).
  if (family1.familyProfile) {
    const req = await prisma.careRequest.create({
      data: {
        familyId: family1.familyProfile.id,
        startAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
        endAt: new Date(Date.now() + 1000 * 60 * 60 * 29),
        childrenCount: 2,
        ageGroups: [3, 6],
        notes: 'Necessitem canguro demà de 18:00 a 23:00 a Gràcia.',
        budgetMax: 1300,
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 3),
      },
    });
    await prisma.$executeRaw`
      UPDATE "CareRequest"
      SET "approxGeom" = ST_SetSRID(ST_MakePoint(2.1561, 41.4036), 4326)::geography
      WHERE "id" = ${req.id}::uuid
    `;
  }

  console.log('✅ Seed completado: 8 canguros, 1 familia, 1 petición.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

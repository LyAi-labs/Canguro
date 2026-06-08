/** DTOs validados con zod — compartidos entre API (validación) y clientes (tipos). */
import { z } from 'zod';
import { AGE_GROUPS, PROFILE_LANGUAGES, SITTER_ATTRIBUTES } from './constants.js';

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  firstName: z.string().min(1).max(80),
  lastName: z.string().min(1).max(80),
  role: z.enum(['FAMILY', 'SITTER']).default('FAMILY'),
  locale: z.enum(['ca', 'es']).default('ca'),
});
export type RegisterDto = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});
export type LoginDto = z.infer<typeof loginSchema>;

export const sitterProfileSchema = z.object({
  headline: z.string().max(120).optional(),
  bio: z.string().max(2000).optional(),
  hourlyRate: z.number().int().min(500).max(10000), // 5–100 €/h en céntimos
  experienceYears: z.number().int().min(0).max(60),
  ageGroups: z.array(z.number().refine((n) => (AGE_GROUPS as readonly number[]).includes(n))),
  languages: z.array(z.enum(PROFILE_LANGUAGES)),
  education: z.string().max(300).optional(),
  hasFirstAid: z.boolean().default(false),
  attributes: z.array(z.enum(SITTER_ATTRIBUTES)).default([]),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  city: z.string().max(120).optional(),
  neighborhood: z.string().max(120).optional(),
  postalCode: z.string().max(10).optional(),
});
export type SitterProfileDto = z.infer<typeof sitterProfileSchema>;

export const availabilitySlotSchema = z.object({
  weekday: z.number().int().min(0).max(6),
  startMin: z.number().int().min(0).max(1440),
  endMin: z.number().int().min(0).max(1440),
  recurring: z.boolean().default(true),
  date: z.coerce.date().optional(),
  available: z.boolean().default(true),
});
export type AvailabilitySlotDto = z.infer<typeof availabilitySlotSchema>;

export const searchSchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  radiusMeters: z.coerce.number().int().min(100).max(50000).default(5000),
  ageGroups: z.array(z.coerce.number()).default([]),
  languages: z.array(z.string()).default([]),
  maxRate: z.coerce.number().int().optional(),
  startAt: z.coerce.date().optional(),
  endAt: z.coerce.date().optional(),
  limit: z.coerce.number().int().min(1).max(200).default(60),
});
export type SearchDto = z.infer<typeof searchSchema>;

export const createBookingSchema = z
  .object({
    sitterId: z.string().uuid(),
    startAt: z.coerce.date(),
    endAt: z.coerce.date(),
    childrenCount: z.number().int().min(1).max(8),
    ageGroups: z.array(z.number()).default([]),
    address: z.string().min(1).max(300),
    requestId: z.string().uuid().optional(),
  })
  .refine((d) => d.endAt > d.startAt, { message: 'endAt debe ser posterior a startAt' });
export type CreateBookingDto = z.infer<typeof createBookingSchema>;

export const careRequestSchema = z
  .object({
    startAt: z.coerce.date(),
    endAt: z.coerce.date(),
    childrenCount: z.number().int().min(1).max(8),
    ageGroups: z.array(z.number()).default([]),
    notes: z.string().max(1000).optional(),
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
    budgetMax: z.number().int().optional(),
  })
  .refine((d) => d.endAt > d.startAt, { message: 'endAt debe ser posterior a startAt' });
export type CareRequestDto = z.infer<typeof careRequestSchema>;

export const reviewSchema = z.object({
  bookingId: z.string().uuid(),
  rating: z.number().int().min(1).max(5),
  publicText: z.string().max(1500).optional(),
  privateStructured: z
    .object({
      puntualidad: z.number().int().min(1).max(5).optional(),
      seguridad: z.number().int().min(1).max(5).optional(),
      comunicacion: z.number().int().min(1).max(5).optional(),
    })
    .optional(),
});
export type ReviewDto = z.infer<typeof reviewSchema>;

export const messageSchema = z.object({
  conversationId: z.string().uuid(),
  body: z.string().min(1).max(4000),
  imageUrl: z.string().url().optional(),
});
export type MessageDto = z.infer<typeof messageSchema>;

/**
 * Alta del certificado penal (CRGSDS).
 * RGPD: NO se sube el PDF — solo el CSV (código seguro de verificación) y la fecha
 * de emisión. El backend valida la vigencia y persiste únicamente el resultado.
 */
export const criminalRecordSchema = z.object({
  reference: z.string().min(8).max(64), // CSV del certificado (no el PDF)
  issuedAt: z.coerce.date(),
});
export type CriminalRecordDto = z.infer<typeof criminalRecordSchema>;

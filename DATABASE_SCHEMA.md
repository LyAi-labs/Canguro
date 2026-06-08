# DATABASE_SCHEMA.md — Canguro

> **Modelo de datos** (PostgreSQL 16 + PostGIS). Refleja `packages/database/prisma/schema.prisma`.
> Última actualización: 2026-06-06.

---

## 1. Diagrama de entidades (resumen)

```
User 1─1 SitterProfile 1─* Availability
 │         │ 1─* Verification
 │         │ 1─* Badge
 │         └ 1─1 StripeAccount
 ├─ 1─1 FamilyProfile 1─* Child
 ├─ 1─* Booking (como family o sitter)
 ├─ 1─* Review (autor / sujeto)
 ├─ 1─* Message / Conversation
 ├─ 1─* CareRequest (Modo B) 1─* RequestApplication
 └─ 1─* Report
Booking 1─1 Payment
```

---

## 2. Enums

- `UserRole`: `FAMILY`, `SITTER`, `ADMIN`
- `Gender` (opcional): `F`, `M`, `X`, `NA`
- `VerificationType`: `EMAIL`, `PHONE`, `IDENTITY`, `CRIMINAL_RECORD`, `FIRST_AID`, `REFERENCE`
- `VerificationStatus`: `PENDING`, `IN_REVIEW`, `VERIFIED`, `REJECTED`, `EXPIRED`
- `SitterStatus`: `DRAFT`, `PENDING_VERIFICATION`, `ACTIVE`, `SUSPENDED`
- `BookingStatus`: `REQUESTED`, `ACCEPTED`, `MEET_GREET`, `CONFIRMED`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`, `DISPUTED`
- `PaymentStatus`: `REQUIRES_PAYMENT`, `AUTHORIZED`, `HELD`, `RELEASED`, `REFUNDED`, `FAILED`
- `RequestStatus`: `OPEN`, `MATCHED`, `CLOSED`, `EXPIRED`
- `TrustLevel`: `NEW`, `VERIFIED`, `TRUSTED`, `SUPER`

---

## 3. Tablas principales

### `User`
| Campo | Tipo | Notas |
|---|---|---|
| id | uuid PK | |
| email | citext unique | |
| passwordHash | text? | null si solo OAuth |
| phone | text? | E.164 |
| phoneVerified | bool | |
| emailVerified | bool | |
| roles | UserRole[] | familia y/o canguro |
| locale | text | `ca` / `es` |
| firstName, lastName | text | |
| avatarUrl | text? | |
| createdAt, updatedAt | timestamptz | |
| deletedAt | timestamptz? | soft-delete RGPD |

### `OAuthAccount`
provider (`google`/`apple`), providerId, userId → User.

### `SitterProfile`
| Campo | Tipo | Notas |
|---|---|---|
| id | uuid PK | |
| userId | uuid unique FK | |
| status | SitterStatus | `ACTIVE` solo con certificado penal verificado |
| headline, bio | text | |
| hourlyRate | int | céntimos €/h |
| experienceYears | int | |
| ageGroups | int[] | rangos de edad cubiertos (0,1,3,6,12) |
| languages | text[] | `ca,es,en…` |
| education | text? | |
| hasFirstAid | bool | |
| attributes | text[] | `babies, school_pickup, homework, driver, non_smoker…` |
| **locationGeom** | geography(Point,4326) | ubicación **exacta** (cifrada/protegida a nivel app) |
| **approxGeom** | geography(Point,4326) | **difuminada** (rejilla ~400 m) — la que se expone |
| city, neighborhood, postalCode | text | |
| trustScore | int | 0–1000 (cache, recalculado por eventos) |
| trustLevel | TrustLevel | derivado |
| ratingAvg | float | media de reseñas |
| ratingCount | int | |
| completedBookings | int | |
| lastActiveAt | timestamptz | badge "activo" |

> Índice GIST sobre `approxGeom` para búsqueda por *bounding box*; índice sobre
> `(status, trustScore)` para ranking.

### `FamilyProfile`
userId unique FK, approxGeom, city/neighborhood/postalCode, notes.

### `Child`  *(datos minimizados, intervención parental — RGPD)*
familyId FK, **solo**: `birthYear` (no fecha exacta), `allergies?`, `notes?`. Sin nombre
salvo alias opcional. Acceso restringido; visible al canguro solo tras reserva confirmada.

### `Availability`
sitterId FK, `weekday` (0–6), `startMin`, `endMin` (minutos desde medianoche),
`recurring` bool, `date?` (excepción puntual), `available` bool.

### `Verification`
| Campo | Tipo | Notas |
|---|---|---|
| id | uuid PK | |
| sitterId | uuid FK | |
| type | VerificationType | |
| status | VerificationStatus | |
| provider | text? | `stripe_identity`, `didit`, `mjusticia`… |
| reference | text? | id externo / CSV del certificado (no el PDF) |
| issuedAt, expiresAt | timestamptz? | el certificado penal exige vigencia <3 meses al subir + renovación |
| createdAt, updatedAt | timestamptz | |

> **No se almacena el documento**. Solo el resultado verificado (PRD §12.1). Cifrado +
> acceso por rol + log de accesos.

### `Badge`
sitterId FK, `code` (`super_sitter`, `first_aid`, `criminal_clear`, `babies`…),
`grantedAt`. Derivados de verificaciones/métricas.

### `CareRequest` (Modo B)
familyId FK, `startAt`, `endAt`, `childrenCount`, `ageGroups int[]`, `notes`,
approxGeom, `budgetMax int?`, `status RequestStatus`, `expiresAt`.

### `RequestApplication`
requestId FK, sitterId FK, `message`, `proposedRate int?`, `status` (`applied`,
`accepted`, `declined`), createdAt. Unique(requestId, sitterId).

### `Booking`
| Campo | Tipo | Notas |
|---|---|---|
| id | uuid PK | |
| familyId, sitterId | uuid FK | |
| requestId | uuid? FK | si vino de Modo B |
| status | BookingStatus | máquina de estados |
| startAt, endAt | timestamptz | |
| childrenCount | int | |
| ageGroups | int[] | |
| address | text (cifrado) | revelado solo al confirmar |
| hourlyRate | int | céntimos €/h fijado al reservar |
| hours | float | |
| subtotal | int | rate·hours |
| familyFee | int | ~7% |
| sitterFee | int | ~15% |
| total | int | subtotal + familyFee |
| sitterPayout | int | subtotal − sitterFee |
| meetGreetAt | timestamptz? | |
| cancelledBy | uuid? | |
| cancelReason | text? | |
| createdAt, updatedAt | timestamptz | |

### `Payment`
bookingId unique FK, `status PaymentStatus`, `stripePaymentIntentId`,
`stripeTransferId?`, `amount`, `applicationFee`, `tip int default 0` (0% comisión),
`heldUntil timestamptz`, `releasedAt?`, `refundedAmount int?`.

### `StripeAccount`
userId unique FK (canguro), `stripeAccountId`, `chargesEnabled`, `payoutsEnabled`,
`detailsSubmitted`.

### `Conversation` / `Message`
Conversation: participantes (familyId, sitterId), `bookingId?`, `lastMessageAt`.
Message: conversationId FK, senderId FK, `body`, `imageUrl?`, `readAt?`, createdAt.
Filtro anti-contacto aplicado antes de persistir si la conversación no tiene reserva confirmada.

### `Review`  *(double-blind, lección Airbnb)*
bookingId FK, authorId FK, subjectId FK, `direction` (`family_to_sitter`/`sitter_to_family`),
`rating` (1–5), `publicText?`, `privateStructured jsonb?` (puntualidad, seguridad,
comunicación), `published bool` (se publica al enviar ambos o expirar 14 días),
createdAt. Unique(bookingId, direction).

### `Report` / `ModerationAction`
Denuncias (reporterId, targetId, reason, status) y acciones de moderación (auditoría).

### `AuditLog`
Accesos a datos sensibles (quién, qué, cuándo) — requisito RGPD.

---

## 4. Índices clave
- `SitterProfile`: GIST(`approxGeom`), btree(`status`,`trustScore` desc), btree(`lastActiveAt`).
- `Booking`: btree(`sitterId`,`startAt`), btree(`familyId`,`status`).
- `Message`: btree(`conversationId`,`createdAt`).
- `Verification`: btree(`sitterId`,`type`,`status`), btree(`expiresAt`).

---

## 5. Notas RGPD en el modelo
- `Child` minimizado (año de nacimiento, no fecha; sin nombre real obligatorio).
- `Verification` guarda resultado, no documento.
- `address`/`locationGeom` cifrados a nivel de aplicación.
- `deletedAt` para soft-delete + job de anonimización al cesar la relación.
- `AuditLog` de accesos a datos especiales.

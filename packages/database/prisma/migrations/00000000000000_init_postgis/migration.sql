-- Extensiones necesarias (idempotente). El resto del esquema lo genera `prisma migrate`.
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS citext;

-- Nota: los índices GIST sobre las columnas geography se crean en la migración
-- `add_gist_indexes` una vez Prisma ha creado las tablas. Ver README de database.

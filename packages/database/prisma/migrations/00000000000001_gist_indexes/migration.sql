-- Índices GIST para búsqueda geográfica eficiente (mapa = núcleo del producto).
CREATE INDEX IF NOT EXISTS "SitterProfile_approxGeom_gist"
  ON "SitterProfile" USING GIST ("approxGeom");

CREATE INDEX IF NOT EXISTS "FamilyProfile_approxGeom_gist"
  ON "FamilyProfile" USING GIST ("approxGeom");

CREATE INDEX IF NOT EXISTS "CareRequest_approxGeom_gist"
  ON "CareRequest" USING GIST ("approxGeom");

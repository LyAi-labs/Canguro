# DISCOVERY INTERVIEW — Canguro

> Entrevista de descubrimiento de producto. El fundador responde; cada respuesta
> se convierte en decisión registrada en `PROJECT_MASTER_PLAN.md`.
> Estado: 🔄 recogiendo respuestas.

Las preguntas marcadas con ⭐ son **gates**: bloquean el diseño hasta cerrarse.

---

## A. Modelo de negocio y monetización

1. ⭐ **¿Cómo monetizamos?**
   - (a) Comisión por servicio (% sobre cada reserva, tipo Rover/Airbnb)
   - (b) Suscripción a familias para contactar (tipo Care.com/Sitly/Babysits)
   - (c) Suscripción a canguros para destacar
   - (d) Mixto / freemium
2. Si hay comisión, ¿qué % te parece y quién la paga (familia, canguro o ambos)?
3. ¿Habrá funciones de pago (destacar perfil, boost, badges premium)?
4. ¿Precio de lanzamiento agresivo (gratis al principio para captar oferta)?

## B. Pagos

5. ⭐ **¿El pago del servicio pasa por la plataforma** (in-app, con retención/escrow)
   o la plataforma solo conecta y el dinero se paga aparte (efectivo/Bizum)?
6. Si pasa por plataforma: ¿cuándo se libera el dinero al canguro (al terminar,
   tras 24h, tras confirmación de la familia)?
7. ¿Quieres soportar propinas?

## C. Estatus legal de los canguros

8. ⭐ **¿Qué son legalmente los canguros en la plataforma?**
   - (a) Particulares que prestan ayuda puntual (la familia es quien contrata; nosotros solo conectamos)
   - (b) Empleadas/os de hogar (régimen especial Seguridad Social)
   - (c) Autónomos que facturan
   - (d) No nos posicionamos: solo somos tablón de contacto
9. ¿Quieres ofrecer herramientas para legalizar la relación (contrato, alta en
   Seguridad Social, nóminas) como hace Yoopies, o queda fuera del MVP?

## D. Verificación y confianza

10. ⭐ **Certificado de Delitos de Naturaleza Sexual** (obligatorio por ley en España
    para trabajar con menores): ¿lo exigimos a TODOS los canguros antes de poder
    ofrecer servicios, lo pedimos como badge opcional, o lo dejamos fuera del MVP?
11. ¿Qué verificaciones quieres en el MVP? (email, teléfono, DNI/identidad,
    certificado penal, referencias, entrevista en vídeo)
12. ¿Verificación de identidad con foto de DNI + selfie (KYC automático) desde el día 1?

## E. Caso de uso y alcance

13. ⭐ **¿Cuál es el caso de uso principal del MVP?**
    - (a) Canguro puntual urgente ("hoy a las 18h")
    - (b) Canguro recurrente (fijo semanal)
    - (c) Ambos por igual
14. ¿Edades de los niños que cubrimos? ¿Bebés (<1 año) incluidos?
15. ¿Solo cuidado de niños o también apoyo escolar, llevar/recoger del cole,
    canguro a domicilio del canguro vs en casa de la familia?
16. ¿Cobertura: toda Cataluña desde el día 1, o arrancamos en Barcelona ciudad/AMB?

## F. Mapa y privacidad

17. ¿El mapa muestra la ubicación aproximada de los canguros (zona/barrio) por
    privacidad, o ubicación exacta solo tras aceptar una reserva?
18. ¿La búsqueda principal es "familia busca canguro en el mapa" o "familia publica
    necesidad y los canguros responden" (o ambas)?

## G. Reputación

19. ¿Te gusta el **Trust Score 0-1000** como concepto, o prefieres un sistema de
    estrellas clásico + badges?
20. ¿Reseñas bidireccionales (la familia valora al canguro Y el canguro a la familia)?
21. ¿La reputación debe afectar al orden en el mapa/búsqueda (los mejores arriba)?

## H. Mensajería y soporte

22. ¿Chat in-app obligatorio (no se comparten teléfonos hasta confirmar reserva)?
23. ¿Soporte humano en el MVP o solo centro de ayuda/FAQ?

## I. Seguros y responsabilidad

24. ¿Quieres ofrecer un seguro de responsabilidad civil para los servicios
    (tipo AirCover/Rover Guarantee)? ¿En el MVP o más adelante?

## J. Plataforma y go-to-market

25. ⭐ **¿Web, app móvil o ambas en el MVP?** (afecta mucho a la arquitectura)
26. ¿Qué lado del marketplace crees más difícil de captar: familias u oferta de
    canguros? ¿Tienes ya algún canal para conseguir los primeros canguros?
27. Idiomas de la plataforma: ¿castellano + catalán desde el día 1?
28. ¿Tienes nombre/marca decidido ("Canguro" es provisional)? ¿Dominio?
29. ¿Presupuesto/infraestructura: usamos el servidor Hetzner de LyAi o cloud nuevo?
30. ¿Plazo objetivo para tener un MVP funcionando?

---

## Respuestas del fundador

- **A1 (monetización):** Comisión por reserva.
- **B5 (pagos):** In-app con retención/escrow.
- **C8 (estatus legal):** Particulares — la plataforma solo conecta.
- **J25 (plataforma):** Web + app nativa a la vez (→ monorepo, backend compartido).

- **E13 (caso de uso):** Ambos (puntual + recurrente), búsqueda en mapa.
- **E16 (cobertura):** Toda Cataluña desde el día 1.
- **A2 (comisión):** Doble — canguro (~15%) + familia (~7%).
- **D10 (certificado penal):** Obligatorio para todos los canguros.
- **F17 (privacidad mapa):** Zona aproximada; exacta solo tras confirmar reserva.
- **G19 (reputación):** Trust Score 0-1000 + estrellas + badges.
- **I24 (seguro RC):** Sí, post-MVP.

_(pendientes menores: edades, idiomas, chat, marca, plazo, infraestructura — se aplicarán defaults en el PRD y se confirmarán contigo)_

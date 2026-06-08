import { NextRequest, NextResponse } from 'next/server';

/**
 * Puerta de acceso de la sección Informes.
 *
 * Protege ÚNICAMENTE la ruta /informes (y sus descargas en /informes/*.pdf|.md)
 * mediante HTTP Basic Auth. El resto del sitio queda abierto.
 *
 * ⚠️ NOTA DE SEGURIDAD: las credenciales son una "puerta blanda" para contenido
 * de marketing (informes estratégicos), NO seguridad real. El repositorio es
 * público, así que estas credenciales son visibles. No usar este mecanismo para
 * proteger datos sensibles (menores, KYC, certificados). Para eso → auth real
 * en el backend + RGPD + auditoría de seguridad (LyAi TIER 1).
 *
 * Las credenciales pueden sobreescribirse por entorno con INFORMES_USER /
 * INFORMES_PASS; si no se definen, caen al valor de demo flany/flany.
 */
const USER = process.env.INFORMES_USER ?? 'flany';
const PASS = process.env.INFORMES_PASS ?? 'flany';

export function middleware(req: NextRequest) {
  const header = req.headers.get('authorization');

  if (header?.startsWith('Basic ')) {
    const decoded = atob(header.slice(6));
    const sep = decoded.indexOf(':');
    const user = decoded.slice(0, sep);
    const pass = decoded.slice(sep + 1);
    if (user === USER && pass === PASS) {
      return NextResponse.next();
    }
  }

  return new NextResponse('Autenticación requerida — sección Informes.', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="Informes Canguro", charset="UTF-8"',
    },
  });
}

export const config = {
  // Solo la sección de informes; el resto del sitio no se ve afectado.
  matcher: ['/informes/:path*'],
};

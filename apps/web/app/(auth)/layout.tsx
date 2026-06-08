/**
 * Layout del grupo de autenticación (/entrar, /registro).
 * Centra el contenido en una tarjeta cálida sobre fondo crema, mobile-first.
 */
import type { ReactNode } from 'react';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="container-app flex min-h-[calc(100vh-4rem)] items-center justify-center py-10">
      <div className="w-full max-w-md">{children}</div>
    </div>
  );
}

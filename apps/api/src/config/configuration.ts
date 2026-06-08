export interface AppConfig {
  port: number;
  jwt: {
    accessSecret: string;
    refreshSecret: string;
    accessTtl: number;
    refreshTtl: number;
  };
  fees: { sitterBps: number; familyBps: number };
  stripe: { secretKey: string; webhookSecret: string };
}

export const config = (): AppConfig => ({
  port: Number(process.env.API_PORT ?? 4000),
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET ?? 'dev-access',
    refreshSecret: process.env.JWT_REFRESH_SECRET ?? 'dev-refresh',
    accessTtl: Number(process.env.JWT_ACCESS_TTL ?? 900),
    refreshTtl: Number(process.env.JWT_REFRESH_TTL ?? 2_592_000),
  },
  fees: {
    sitterBps: Number(process.env.PLATFORM_FEE_SITTER_BPS ?? 1500),
    familyBps: Number(process.env.PLATFORM_FEE_FAMILY_BPS ?? 700),
  },
  stripe: {
    secretKey: process.env.STRIPE_SECRET_KEY ?? '',
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET ?? '',
  },
});

import 'dotenv/config';

const csv = (value = '') => value.split(',').map((item) => item.trim()).filter(Boolean);
const num = (value, fallback) => Number.isFinite(Number(value)) ? Number(value) : fallback;

export const env = {
  discordToken: process.env.DISCORD_TOKEN,
  clientId: process.env.DISCORD_CLIENT_ID,
  guildId: process.env.DISCORD_GUILD_ID,
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/bangladesh-payments',
  paymentTokenSecret: process.env.PAYMENT_TOKEN_SECRET || 'development-secret-change-me',
  merchantName: process.env.MERCHANT_NAME || 'Zenith Payments Bangladesh',
  adminChannelId: process.env.ADMIN_CHANNEL_ID,
  auditChannelId: process.env.AUDIT_CHANNEL_ID,
  supportChannelId: process.env.SUPPORT_CHANNEL_ID,
  customerRoleId: process.env.CUSTOMER_ROLE_ID,
  adminRoleIds: csv(process.env.ADMIN_ROLE_IDS),
  defaultExpiryMinutes: num(process.env.DEFAULT_EXPIRY_MINUTES, 15),
  cooldownSeconds: num(process.env.PAYMENT_COOLDOWN_SECONDS, 30),
  maxActivePaymentsPerUser: num(process.env.MAX_ACTIVE_PAYMENTS_PER_USER, 3),
  merchants: {
    bKash: process.env.BKASH_NUMBER || '01700000000',
    Nagad: process.env.NAGAD_NUMBER || '01800000000',
    Rocket: process.env.ROCKET_NUMBER || '01900000000',
    Upay: process.env.UPAY_NUMBER || '01600000000',
  },
};

export function assertRuntimeEnv() {
  const missing = ['discordToken', 'clientId'].filter((key) => !env[key]);
  if (missing.length) throw new Error(`Missing required environment values: ${missing.join(', ')}. Run npm run setup:env from the bot directory, then fill any remaining required values in .env.`);
}

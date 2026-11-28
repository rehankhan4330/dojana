import 'dotenv/config';
import crypto from 'node:crypto';

const env = process.env;
const isProd = env.NODE_ENV === 'production';

let jwtSecret = env.JWT_SECRET || '';
if (!jwtSecret) {
  if (isProd) {
    // Checked in index.js before the server starts.
  } else {
    // Dev only: random per-process secret (admin sessions end on restart).
    jwtSecret = crypto.randomBytes(32).toString('hex');
    console.warn('[config] JWT_SECRET is not set. Using a temporary secret for development.');
  }
}

export const config = {
  isProd,
  port: Number(env.PORT) || 4000,
  mongoUri: env.MONGODB_URI || '',
  jwtSecret,
  clientOrigins: (env.CLIENT_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((s) => s.trim().replace(/\/$/, ''))
    .filter(Boolean),
  trustProxy: env.TRUST_PROXY ? Number(env.TRUST_PROXY) : 1,
  cloudinary: {
    cloudName: env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: env.CLOUDINARY_API_KEY || '',
    apiSecret: env.CLOUDINARY_API_SECRET || '',
  },
  resendKey: env.RESEND_API_KEY || '',
  mailFrom: env.MAIL_FROM || '',
};

/** Returns a list of human-readable problems that must stop the server from starting. */
export function startupProblems() {
  const problems = [];
  if (!config.mongoUri) problems.push('MONGODB_URI is missing. Add it to server/.env (see server/.env.example).');
  if (isProd && !config.jwtSecret) problems.push('JWT_SECRET is missing. Add a long random string to the environment.');
  if (isProd && config.jwtSecret && config.jwtSecret.length < 32) problems.push('JWT_SECRET is too short (use at least 32 characters).');
  return problems;
}

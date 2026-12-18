import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const DEFAULT_CLIENT_ORIGIN = 'http://localhost:5173';

function parseAllowedOrigins(rawValue) {
  if (!rawValue || typeof rawValue !== 'string') {
    return [DEFAULT_CLIENT_ORIGIN];
  }

  const origins = [];
  for (const part of rawValue.split(',')) {
    const candidate = part.trim().replace(/\/+$/, '');
    if (!candidate || candidate === '*') {
      continue;
    }

    try {
      const parsed = new URL(candidate);
      if (
        (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
        !origins.includes(parsed.origin)
      ) {
        origins.push(parsed.origin);
      }
    } catch {
      // Ignore malformed origins safely
    }
  }

  return origins.length > 0 ? origins : [DEFAULT_CLIENT_ORIGIN];
}

const parsedPort = Number.parseInt(process.env.PORT ?? '5000', 10);
const isValidPort = !Number.isNaN(parsedPort) && parsedPort > 0 && parsedPort <= 65535;
const allowedOrigins = parseAllowedOrigins(process.env.CLIENT_ORIGIN);

export const config = {
  port: isValidPort ? parsedPort : 5000,
  clientOrigin: allowedOrigins[0],
  allowedOrigins,
  tmdbBaseUrl: 'https://api.themoviedb.org/3',
  tmdbTimeoutMs: 8000,
};

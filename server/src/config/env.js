import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const parsedPort = Number.parseInt(process.env.PORT ?? '5000', 10);
const isValidPort = !Number.isNaN(parsedPort) && parsedPort > 0 && parsedPort <= 65535;

export const config = {
  port: isValidPort ? parsedPort : 5000,
  clientOrigin: 'http://localhost:5173',
  tmdbBaseUrl: 'https://api.themoviedb.org/3',
  tmdbTimeoutMs: 8000,
};


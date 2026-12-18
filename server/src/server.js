import app from './app.js';
import { config } from './config/env.js';

app.listen(config.port, () => {
  console.log(`MovieVerse 2.0 server listening on http://localhost:${config.port}`);
});


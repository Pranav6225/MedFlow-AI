import app from './app.js';
import { env } from './config/env.js';

/**
 * Starts the MedFlow AI Express HTTP server on the configured port (default 5000).
 */
app.listen(env.port, () => {
  console.log(
    `MedFlow AI backend listening on http://localhost:${env.port} (${env.nodeEnv})`
  );
});

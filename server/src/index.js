import mongoose from 'mongoose';
import { config, startupProblems } from './config.js';
import { createApp } from './app.js';

function fail(lines) {
  console.error('\n[startup] The server cannot start:');
  for (const l of lines) console.error(`  - ${l}`);
  console.error('');
  process.exit(1);
}

const problems = startupProblems();
if (problems.length) fail(problems);

mongoose.set('strictQuery', true);

try {
  await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 10000 });
} catch (err) {
  // Never print the URI (it contains the password) or a stack trace.
  const reason =
    err?.name === 'MongoParseError'
      ? 'MONGODB_URI is not a valid MongoDB connection string.'
      : err?.name === 'MongoServerSelectionError'
        ? 'Could not reach MongoDB. Check MONGODB_URI, the Atlas user/password and Atlas Network Access (IP allow list).'
        : `Could not connect to MongoDB (${err?.name || 'error'}).`;
  fail([reason]);
}

mongoose.connection.on('disconnected', () => console.warn('[db] disconnected'));
mongoose.connection.on('reconnected', () => console.log('[db] reconnected'));

const app = createApp();
const server = app.listen(config.port, () => {
  console.log(`[server] Dojana Studio API listening on port ${config.port} (${config.isProd ? 'production' : 'development'})`);
});

function shutdown() {
  server.close(() => mongoose.disconnect().finally(() => process.exit(0)));
  setTimeout(() => process.exit(0), 5000).unref();
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

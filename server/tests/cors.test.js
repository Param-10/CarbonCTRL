import { afterAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { setTempDb, cleanUpDb } from './helpers/db.js';

// DATABASE_PATH must be set before the app/db modules are evaluated.
const dbPath = setTempDb('carbonctrl-cors');

const { default: app } = await import('../app.js');
const { sqlite } = await import('../db/index.js');

afterAll(() => {
  sqlite.close();
  cleanUpDb(dbPath);
});

const preflight = (origin) =>
  request(app)
    .options('/api/auth/login')
    .set('Origin', origin)
    .set('Access-Control-Request-Method', 'POST');

describe('CORS', () => {
  it('allows the deployed frontend', async () => {
    const origin = 'https://frolicking-meringue-bbfc0c.netlify.app';
    const res = await preflight(origin);
    expect(res.status).toBe(204);
    expect(res.headers['access-control-allow-origin']).toBe(origin);
  });

  it.each(['https://carbonctrl.us', 'https://carbonctrl.netlify.app'])(
    'does not trust %s, an address the project does not control',
    async (origin) => {
      const res = await preflight(origin);
      expect(res.headers['access-control-allow-origin']).toBeUndefined();
    }
  );
});

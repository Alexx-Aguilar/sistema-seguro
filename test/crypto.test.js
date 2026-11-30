import test from 'node:test';
import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = 'postgres://test:test@localhost:5432/test';
process.env.SESSION_SECRET = 'test-secret-with-at-least-32-characters-long';
process.env.DATA_ENCRYPTION_KEY = Buffer.alloc(32, 7).toString('base64');
process.env.ALLOWED_ORIGIN = 'http://localhost:3000';

const { encrypt, decrypt, sha256, randomToken } = await import('../src/crypto.js');

test('AES-256-GCM encrypts and decrypts with a unique payload', () => {
  const first = encrypt('nota privada');
  const second = encrypt('nota privada');
  assert.notEqual(first, second);
  assert.equal(decrypt(first), 'nota privada');
  assert.equal(decrypt(second), 'nota privada');
});

test('tampering is rejected by the GCM authentication tag', () => {
  const [iv, tag, data] = encrypt('integridad').split('.');
  const tampered = Buffer.from(data, 'base64url');
  tampered[0] ^= 1;
  const changed = `${iv}.${tag}.${tampered.toString('base64url')}`;
  assert.throws(() => decrypt(changed));
});

test('recovery token is high entropy and hashed before persistence', () => {
  const token = randomToken();
  assert.equal(token.length >= 40, true);
  assert.notEqual(sha256(token), token);
});

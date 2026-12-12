const test = require('node:test');
const assert = require('node:assert/strict');
const { signToken, authenticate, requireAdmin } = require('../middleware/auth');

function makeResponse() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

test('accepts a signed portal token and attaches its role', () => {
  const token = signToken({ role: 'doctor', id: 'doctor-123' });
  const req = { get: () => `Bearer ${token}` };
  const res = makeResponse();
  let continued = false;

  authenticate(req, res, () => { continued = true; });

  assert.equal(continued, true);
  assert.equal(req.auth.role, 'doctor');
  assert.equal(req.auth.id, 'doctor-123');
});

test('rejects invalid tokens and denies admin-only routes to doctors', () => {
  const invalidRes = makeResponse();
  authenticate({ get: () => 'Bearer invalid' }, invalidRes, () => assert.fail('invalid token accepted'));
  assert.equal(invalidRes.statusCode, 401);

  const doctorToken = signToken({ role: 'doctor', id: 'doctor-123' });
  const forbiddenRes = makeResponse();
  requireAdmin({ get: () => `Bearer ${doctorToken}` }, forbiddenRes, () => assert.fail('doctor entered admin route'));
  assert.equal(forbiddenRes.statusCode, 403);
});

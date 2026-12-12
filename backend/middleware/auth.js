const crypto = require('crypto');

const TOKEN_SECRET = process.env.AUTH_TOKEN_SECRET || crypto.randomBytes(32).toString('hex');

function signToken(payload) {
  const body = Buffer.from(JSON.stringify({
    ...payload,
    expiresAt: Date.now() + 12 * 60 * 60 * 1000,
  })).toString('base64url');
  const signature = crypto.createHmac('sha256', TOKEN_SECRET).update(body).digest('base64url');
  return `${body}.${signature}`;
}

function authenticate(req, res, next) {
  const token = req.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return res.status(401).json({ message: 'يرجى تسجيل الدخول أولاً.' });

  const [body, signature, extra] = token.split('.');
  if (!body || !signature || extra) {
    return res.status(401).json({ message: 'جلسة الدخول غير صالحة.' });
  }
  const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(body).digest();
  let actual;
  try {
    actual = Buffer.from(signature, 'base64url');
  } catch {
    return res.status(401).json({ message: 'جلسة الدخول غير صالحة.' });
  }
  if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) {
    return res.status(401).json({ message: 'جلسة الدخول غير صالحة.' });
  }

  try {
    const identity = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (!identity.expiresAt || identity.expiresAt <= Date.now()) {
      return res.status(401).json({ message: 'انتهت صلاحية الجلسة. سجل الدخول مجدداً.' });
    }
    req.auth = identity;
    next();
  } catch {
    return res.status(401).json({ message: 'جلسة الدخول غير صالحة.' });
  }
}

function requireAdmin(req, res, next) {
  return authenticate(req, res, () => {
    if (req.auth.role !== 'admin') {
      return res.status(403).json({ message: 'هذه العملية متاحة للإدارة فقط.' });
    }
    next();
  });
}

module.exports = { signToken, authenticate, requireAdmin };

import crypto from 'node:crypto';

interface MinimalRequest {
  method?: string;
  body?: unknown;
}

interface MinimalResponse {
  status(code: number): MinimalResponse;
  json(body: unknown): void;
  setHeader(name: string, value: string): void;
}

const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

function safeCompareStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function signToken(username: string, secret: string): string {
  const payload = Buffer.from(
    JSON.stringify({u: username, exp: Date.now() + SESSION_TTL_MS}),
    'utf8',
  ).toString('base64url');
  const signature = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('base64url');
  return `${payload}.${signature}`;
}

export default function handler(req: MinimalRequest, res: MinimalResponse): void {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.status(405).json({error: 'Método não permitido.'});
    return;
  }

  const expectedUsername = (process.env.ADMIN_USERNAME || '').trim() || 'anonimo';
  const expectedPassword = (process.env.ADMIN_PASSWORD || '').trim();

  if (!expectedPassword) {
    res.status(503).json({
      error:
        'Configure a variável ADMIN_PASSWORD nas Environment Variables da Vercel e faça redeploy para liberar o login.',
    });
    return;
  }

  let parsedBody: Record<string, unknown> = {};
  if (typeof req.body === 'string') {
    try {
      parsedBody = JSON.parse(req.body) as Record<string, unknown>;
    } catch {
      parsedBody = {};
    }
  } else if (req.body && typeof req.body === 'object') {
    parsedBody = req.body as Record<string, unknown>;
  }

  const username = typeof parsedBody.username === 'string' ? parsedBody.username.trim() : '';
  const password = typeof parsedBody.password === 'string' ? parsedBody.password : '';

  if (!username || !password) {
    res.status(400).json({error: 'Informe usuário e senha.'});
    return;
  }

  const userOk = safeCompareStrings(username.toLowerCase(), expectedUsername.toLowerCase());
  const passOk = safeCompareStrings(password, expectedPassword);

  if (!userOk || !passOk) {
    res.status(401).json({error: 'Usuário ou senha incorretos.'});
    return;
  }

  const secret = (process.env.ADMIN_SESSION_SECRET || '').trim() || expectedPassword;
  const token = signToken(expectedUsername, secret);
  res.status(200).json({token, username: expectedUsername});
}

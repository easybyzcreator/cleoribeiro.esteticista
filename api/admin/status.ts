interface MinimalRequest {
  method?: string;
}

interface MinimalResponse {
  status(code: number): MinimalResponse;
  json(body: unknown): void;
  setHeader(name: string, value: string): void;
}

export default function handler(req: MinimalRequest, res: MinimalResponse): void {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') {
    res.status(405).json({error: 'Método não permitido.'});
    return;
  }

  const username = (process.env.ADMIN_USERNAME || '').trim() || 'anonimo';
  const password = (process.env.ADMIN_PASSWORD || '').trim();

  res.status(200).json({
    setupRequired: false,
    envOverrideActive: true,
    envConfigured: password.length > 0,
    username,
  });
}

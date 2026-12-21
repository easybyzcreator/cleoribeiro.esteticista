interface MinimalRequest {
  method?: string;
}

interface MinimalResponse {
  status(code: number): MinimalResponse;
  json(body: unknown): void;
}

export default function handler(req: MinimalRequest, res: MinimalResponse): void {
  if (req.method !== 'POST') {
    res.status(405).json({error: 'Método não permitido.'});
    return;
  }
  res.status(400).json({
    error:
      'Na Vercel, a senha é definida pela variável de ambiente ADMIN_PASSWORD. Altere-a em Settings → Environment Variables e faça redeploy.',
  });
}

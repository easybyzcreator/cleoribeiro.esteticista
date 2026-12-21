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
  res.status(409).json({
    error:
      'Na Vercel, defina ADMIN_USERNAME e ADMIN_PASSWORD nas Environment Variables do projeto.',
  });
}

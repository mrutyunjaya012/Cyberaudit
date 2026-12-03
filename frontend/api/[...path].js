const forwardedRequestHeaders = [
  'accept',
  'authorization',
  'content-type',
  'cookie',
  'x-forwarded-for'
];

const forwardedResponseHeaders = [
  'cache-control',
  'content-disposition',
  'content-type',
  'retry-after',
  'ratelimit',
  'ratelimit-limit',
  'ratelimit-policy',
  'ratelimit-remaining',
  'ratelimit-reset',
  'www-authenticate'
];

export default async function handler(req, res) {
  const backendUrl = process.env.BACKEND_URL;
  if (!backendUrl) {
    return res.status(500).json({ message: 'The backend service URL is not configured.' });
  }

  let destination;
  try {
    const backendOrigin = new URL(backendUrl);
    if (
      !['http:', 'https:'].includes(backendOrigin.protocol) ||
      (process.env.NODE_ENV === 'production' && backendOrigin.protocol !== 'https:')
    ) {
      return res.status(500).json({ message: 'The backend service URL must use HTTPS in production.' });
    }

    const requestUrl = new URL(req.url || '/', 'https://vercel.invalid');
    if (!requestUrl.pathname.startsWith('/api/')) {
      return res.status(404).json({ message: 'Not found.' });
    }
    destination = new URL(`${requestUrl.pathname}${requestUrl.search}`, backendOrigin);
  } catch {
    return res.status(500).json({ message: 'The backend service URL is invalid.' });
  }

  const headers = new Headers();
  for (const name of forwardedRequestHeaders) {
    const value = req.headers[name];
    if (value) headers.set(name, Array.isArray(value) ? value.join(', ') : value);
  }

  let body;
  if (req.method !== 'GET' && req.method !== 'HEAD' && req.body !== undefined) {
    body = Buffer.isBuffer(req.body)
      ? req.body
      : typeof req.body === 'string'
        ? req.body
        : JSON.stringify(req.body);
  }

  try {
    const upstream = await fetch(destination, {
      method: req.method,
      headers,
      body,
      redirect: 'manual'
    });

    res.statusCode = upstream.status;
    for (const name of forwardedResponseHeaders) {
      const value = upstream.headers.get(name);
      if (value) res.setHeader(name, value);
    }

    const cookies = upstream.headers.getSetCookie?.();
    const cookieHeader = cookies?.length ? cookies : upstream.headers.get('set-cookie');
    if (cookieHeader) res.setHeader('set-cookie', cookieHeader);

    return res.end(Buffer.from(await upstream.arrayBuffer()));
  } catch (error) {
    console.error('Vercel API proxy request failed:', error);
    return res.status(502).json({ message: 'The backend service is unavailable.' });
  }
}

import { createServer as createHttpServer } from 'node:http';
import { Readable } from 'node:stream';

export function createServer(springUrl = process.env.SPRING_URL || 'http://localhost:8080') {
  return createHttpServer(async (request, response) => {
    if (!request.url?.startsWith('/api/')) {
      response.writeHead(404).end();
      return;
    }

    try {
      const hasBody = request.method !== 'GET' && request.method !== 'HEAD';
      const upstream = await fetch(new URL(request.url, springUrl), {
        method: request.method,
        headers: request.headers['content-type'] ? { 'content-type': request.headers['content-type'] } : {},
        body: hasBody ? request : undefined,
        duplex: hasBody ? 'half' : undefined,
      });
      for (const header of ['content-type', 'content-disposition', 'location']) {
        const value = upstream.headers.get(header);
        if (value) response.setHeader(header, value);
      }
      response.writeHead(upstream.status);
      if (upstream.body) Readable.fromWeb(upstream.body).pipe(response);
      else response.end();
    } catch {
      if (!response.headersSent) {
        response.writeHead(502, { 'content-type': 'application/json' });
        response.end(JSON.stringify({ message: 'Spring API is unavailable' }));
      } else response.destroy();
    }
  });
}

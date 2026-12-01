import assert from 'node:assert/strict';
import { createServer as createHttpServer } from 'node:http';
import { after, before, test } from 'node:test';
import { createServer } from './server.js';

let spring;
let bff;
let bffUrl;

before(async () => {
  spring = createHttpServer(async (request, response) => {
    if (request.url === '/api/characters' && request.method === 'POST') {
      const body = await Array.fromAsync(request).then(chunks => Buffer.concat(chunks).toString());
      response.writeHead(201, { 'content-type': 'application/json' }).end(body);
    } else if (request.url === '/api/dnd/equipment') {
      response.writeHead(409, { 'content-type': 'application/json' }).end('{"message":"Conflict"}');
    } else response.writeHead(200, { 'content-type': 'application/json' }).end('[]');
  });
  await new Promise(resolve => spring.listen(0, resolve));
  bff = createServer(`http://127.0.0.1:${spring.address().port}`);
  await new Promise(resolve => bff.listen(0, resolve));
  bffUrl = `http://127.0.0.1:${bff.address().port}`;
});

after(async () => {
  await new Promise(resolve => bff.close(resolve));
  await new Promise(resolve => spring.close(resolve));
});

test('forwards a character creation and preserves response status', async () => {
  const response = await fetch(`${bffUrl}/api/characters`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"name":"Aric"}',
  });
  assert.equal(response.status, 201);
  assert.deepEqual(await response.json(), { name: 'Aric' });
});

test('forwards upstream errors and rejects other paths', async () => {
  const conflict = await fetch(`${bffUrl}/api/dnd/equipment`);
  assert.equal(conflict.status, 409);
  assert.deepEqual(await conflict.json(), { message: 'Conflict' });
  assert.equal((await fetch(`${bffUrl}/other`)).status, 404);
});

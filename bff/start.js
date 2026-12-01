import { createServer } from './server.js';

createServer().listen(3000, () => console.log('BFF listening on http://localhost:3000'));

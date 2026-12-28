import path from 'node:path';
import { createApp } from './app.js';
import { createJsonFileStore } from './storage/store.js';

const PORT = Number(process.env.PORT ?? 3000);
const DATA_FILE = path.resolve(process.cwd(), 'data', 'store.json');

const store = createJsonFileStore(DATA_FILE);
const app = createApp(store);

app.listen(PORT, () => {
  console.log(`Cotizador de mallas API running on http://localhost:${PORT}`);
});

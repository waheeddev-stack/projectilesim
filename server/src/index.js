import { createApp } from './app.js';
import { connectDatabase } from './lib/prisma.js';

const port = Number(process.env.PORT || 4000);

await connectDatabase();

createApp().listen(port, () => {
  console.log(`Projectile API listening on http://localhost:${port}`);
});

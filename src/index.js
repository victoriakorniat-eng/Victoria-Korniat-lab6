import 'dotenv/config';
import fs from 'node:fs';
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yaml';
import healthRouter from './routes/health.js';
import linksRouter from './routes/links.js';
import redirectRouter from './routes/redirect.js';
import { notFound, errorHandler } from './errors.js';

const app = express();

// Swagger UI будується з того самого openapi.yaml під час запуску
const spec = YAML.parse(
  fs.readFileSync(new URL('../openapi.yaml', import.meta.url), 'utf8'),
);

app.use(express.json());

app.use('/docs', swaggerUi.serve, swaggerUi.setup(spec));
app.use('/health', healthRouter);
app.use('/api/links', linksRouter);
app.use(redirectRouter); // ОСТАННІМ серед маршрутів: /:code ловить усе, що лишилось

app.use(notFound);
app.use(errorHandler); // error-middleware завжди в самому кінці

const port = Number(process.env.PORT ?? 8080);
app.listen(port, () => console.log(`Server listening on port ${port}`));
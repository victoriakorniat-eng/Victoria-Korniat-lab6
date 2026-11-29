import 'dotenv/config';
import express from 'express';
import healthRouter from './routes/health.js';

const app = express();
app.use('/health', healthRouter);

const port = Number(process.env.PORT ?? 8080);
app.listen(port, () => console.log(`Server listening on port ${port}`));
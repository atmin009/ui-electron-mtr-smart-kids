import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import keysRouter from './routes/keys';
import appsRouter from './routes/apps';
import authRouter from './routes/auth';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '10mb' })); // For cover_image base64

app.use('/api/keys', keysRouter);
app.use('/api/apps', appsRouter);
app.use('/api/auth', authRouter);

app.get('/api/health', (req, res) => {
  res.json({ ok: true, message: 'Media Smart Kids API' });
});

app.listen(PORT, () => {
  console.log(`Media Smart Kids API running at http://localhost:${PORT}`);
});

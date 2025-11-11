import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString(), version: '0.1.0' });
});

app.post('/api/predict', (req, res) => {
  // Minimal placeholder predict response — replace with real model inference later
  const input = req.body || {};
  // basic sanity check
  if (!input || Object.keys(input).length === 0) {
    return res.status(400).json({ error: 'No input provided' });
  }

  // mock probability logic: use age and balance if present
  const base = 0.1;
  const ageFactor = input.age ? Math.min(0.5, (input.age - 18) / 100) : 0;
  const balanceFactor = input.balance ? Math.min(0.4, Math.log10(Math.abs(input.balance || 1) + 1) / 3) : 0;
  const prob = Math.max(0, Math.min(1, base + ageFactor + balanceFactor));

  return res.json({ prediction: prob >= 0.5, probability: Number(prob.toFixed(3)), input });
});

app.get('/', (req, res) => res.send('Bank Marketing Prediction API'));

app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Backend listening on http://localhost:${port}`);
});

export default app;

// ВАЖНО: tracing должен быть импортирован первым!
import { initTracing } from './tracing';
initTracing();

import express, { Request, Response } from 'express';
import log from './logger';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'backend-service' });
});

// Endpoint для обработки запросов от gateway
app.get('/api/process', (req: Request, res: Response) => {
  const startTime = Date.now();
  const userId = req.headers['x-user-id'] as string || 'unknown';

  log.info('Backend received request', {
    method: req.method,
    path: req.path,
    userId,
  });

  // Симулируем какую-то обработку
  const processingTime = Math.floor(Math.random() * 100) + 50;
  
  setTimeout(() => {
    const duration = Date.now() - startTime;

    log.info('Backend processed request', {
      duration,
      processingTime,
      userId,
    });

    res.json({
      message: 'Processed successfully by backend',
      data: {
        userId,
        timestamp: new Date().toISOString(),
        processedIn: processingTime + 'ms',
      },
      service: 'backend-service',
    });
  }, processingTime);
});

// Endpoint для сохранения данных
app.post('/api/store', (req: Request, res: Response) => {
  log.info('Backend storing data', {
    dataSize: JSON.stringify(req.body).length,
  });

  // Симулируем сохранение в БД
  const saveTime = Math.floor(Math.random() * 50) + 20;

  setTimeout(() => {
    log.info('Backend data stored successfully', {
      saveTime,
    });

    res.json({
      message: 'Data stored successfully',
      id: Math.random().toString(36).substring(7),
      storedAt: new Date().toISOString(),
      service: 'backend-service',
    });
  }, saveTime);
});

// Endpoint для тестирования ошибок
app.get('/api/error', (req: Request, res: Response) => {
  log.error('Backend simulating error', new Error('Simulated error'));

  res.status(500).json({
    error: 'Internal server error',
    message: 'This is a simulated error for testing',
  });
});

app.listen(PORT, () => {
  log.info(`Backend service started`, {
    port: PORT,
    nodeEnv: process.env.NODE_ENV || 'development',
  });
});

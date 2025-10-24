// ВАЖНО: tracing должен быть импортирован первым!
import { initTracing } from './tracing';
initTracing();

import express, { Request, Response } from 'express';
import axios from 'axios';
import log from './logger';
import { context, propagation, trace, Baggage } from '@opentelemetry/api';

const app = express();
const PORT = process.env.PORT || 3000;
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3001';

app.use(express.json());

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'gateway-service' });
});

// Главный endpoint - проксирует запросы в backend
app.get('/api/hello', async (req: Request, res: Response) => {
  const startTime = Date.now();
  
  // Устанавливаем baggage для передачи метаданных
  const currentBaggage = propagation.getBaggage(context.active()) || propagation.createBaggage();
  const userId = req.headers['x-user-id'] as string || 'anonymous';
  const requestType = 'api-call';
  
  const baggageWithData = currentBaggage
    .setEntry('userId', { value: userId })
    .setEntry('requestType', { value: requestType });
  
  const newContext = propagation.setBaggage(context.active(), baggageWithData);

  try {
    log.info('Gateway received request', {
      method: req.method,
      path: req.path,
      userId,
    });

    // Выполняем запрос к backend в контексте с baggage
    const backendResponse = await context.with(newContext, async () => {
      const response = await axios.get(`${BACKEND_URL}/api/process`, {
        headers: {
          'x-user-id': userId,
        },
      });
      return response;
    });

    const duration = Date.now() - startTime;

    log.info('Gateway processed request successfully', {
      duration,
      statusCode: backendResponse.status,
    });

    res.json({
      message: 'Success from gateway',
      backendData: backendResponse.data,
      processedBy: 'gateway-service',
    });
  } catch (error: any) {
    const duration = Date.now() - startTime;
    
    log.error('Gateway request failed', error, {
      duration,
      errorMessage: error.message,
    });

    res.status(500).json({
      error: 'Internal server error',
      message: error.message,
    });
  }
});

// Еще один простой endpoint для тестирования
app.post('/api/data', async (req: Request, res: Response) => {
  log.info('Gateway received POST request', {
    body: req.body,
  });

  try {
    const backendResponse = await axios.post(`${BACKEND_URL}/api/store`, req.body);

    log.info('Gateway forwarded data to backend');

    res.json({
      message: 'Data forwarded successfully',
      backendResponse: backendResponse.data,
    });
  } catch (error: any) {
    log.error('Failed to forward data', error);
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  log.info(`Gateway service started`, {
    port: PORT,
    backendUrl: BACKEND_URL,
    nodeEnv: process.env.NODE_ENV || 'development',
  });
});

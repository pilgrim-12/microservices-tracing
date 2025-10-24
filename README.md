# Microservices Distributed Tracing Demo

Проект демонстрирует распределенную трассировку между двумя микросервисами на Node.js + TypeScript с использованием OpenTelemetry.

## Архитектура

```
Client → Gateway Service → Backend Service
            ↓                    ↓
         stdout logs         stdout logs
            ↓                    ↓
        CloudWatch          CloudWatch
```

## Сервисы

- **gateway-service** - Gateway API, принимает запросы и проксирует их в backend
- **backend-service** - Backend API, обрабатывает бизнес-логику

## Что логируется

Каждый запрос логирует в stdout (JSON формат):
- `traceId` - уникальный ID всей цепочки запросов
- `spanId` - уникальный ID текущей операции
- `baggage` - дополнительные метаданные (userId, requestType и т.д.)

## Требования

- Node.js 18+ 
- Docker Desktop
- AWS CLI (для деплоя)

## Локальная разработка

### 1. Установка зависимостей

```bash
# Gateway Service
cd gateway-service
npm install

# Backend Service
cd ../backend-service
npm install
```

### 2. Запуск локально

```bash
# Terminal 1 - Backend Service
cd backend-service
npm run dev

# Terminal 2 - Gateway Service
cd gateway-service
npm run dev
```

### 3. Тестирование

```bash
curl http://localhost:3000/api/hello
```

Проверьте логи в обоих терминалах - вы увидите одинаковый `traceId` в обоих сервисах.

## Запуск через Docker

```bash
docker-compose up --build
```

## Деплой в AWS

См. документацию в папке `docs/` (будет добавлено позже)

## Структура логов

```json
{
  "level": "info",
  "time": 1698163200000,
  "traceId": "1a2b3c4d5e6f7g8h9i0j",
  "spanId": "abc123def456",
  "baggage": {
    "userId": "user-123",
    "requestType": "api-call"
  },
  "message": "Request processed",
  "service": "gateway-service"
}
```

## Технологии

- Node.js + TypeScript
- Express.js
- OpenTelemetry
- Pino (JSON logger)
- Docker
- AWS (ECS/CloudWatch)

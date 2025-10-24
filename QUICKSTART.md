# Быстрый старт

## 1. Локальный запуск (без Docker)

### Установка зависимостей

```bash
# Backend Service
cd backend-service
npm install
cd ..

# Gateway Service
cd gateway-service
npm install
cd ..
```

### Запуск сервисов

**Терминал 1 - Backend Service:**
```bash
cd backend-service
npm run dev
```

**Терминал 2 - Gateway Service:**
```bash
cd gateway-service
npm run dev
```

### Тестирование

```bash
# Простой GET запрос
curl http://localhost:3000/api/hello

# С передачей user ID
curl -H "x-user-id: user-12345" http://localhost:3000/api/hello

# POST запрос
curl -X POST http://localhost:3000/api/data \
  -H "Content-Type: application/json" \
  -d '{"name":"test","value":123}'
```

## 2. Запуск через Docker

### Сборка и запуск

```bash
docker-compose up --build
```

### Остановка

```bash
docker-compose down
```

### Просмотр логов

```bash
# Все сервисы
docker-compose logs -f

# Только gateway
docker-compose logs -f gateway-service

# Только backend
docker-compose logs -f backend-service
```

## 3. Что смотреть в логах

После запроса вы увидите в логах обоих сервисов:

```json
{
  "level": "info",
  "time": 1698163200000,
  "traceId": "a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6",
  "spanId": "1234567890abcdef",
  "baggage": {
    "userId": "user-12345",
    "requestType": "api-call"
  },
  "message": "Request processed"
}
```

**Обратите внимание:**
- `traceId` будет **одинаковым** в обоих сервисах для одного запроса
- `spanId` будет **разным** (каждый сервис создает свой span)
- `baggage` передается между сервисами автоматически

## 4. Endpoints для тестирования

- `GET /health` - проверка здоровья сервиса
- `GET /api/hello` - основной endpoint (gateway → backend)
- `POST /api/data` - отправка данных (gateway → backend)
- `GET /api/error` - тестирование ошибок (только backend)

## 5. Деплой в AWS (кратко)

Будет добавлено позже. Основные варианты:
- AWS ECS с Fargate
- AWS Lambda с API Gateway
- AWS EC2 с Docker

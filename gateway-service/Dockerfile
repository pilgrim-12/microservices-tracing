FROM node:20-alpine

WORKDIR /app

# Копируем package files
COPY package*.json ./

# Устанавливаем зависимости
RUN npm ci --only=production

# Копируем TypeScript конфиг и исходники
COPY tsconfig.json ./
COPY src ./src

# Собираем TypeScript
RUN npm install -D typescript @types/node @types/express
RUN npm run build

# Удаляем dev dependencies и исходники
RUN npm prune --production
RUN rm -rf src tsconfig.json

# Указываем порт
EXPOSE 3000

# Запускаем приложение
CMD ["node", "dist/index.js"]

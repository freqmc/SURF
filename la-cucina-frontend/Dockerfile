# === Stage 1: Build ===
FROM node:18-alpine AS builder
WORKDIR /app

# Устанавливаем pnpm и зависимости
COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --no-frozen-lockfile

# Копируем исходники и собираем
COPY . .
RUN pnpm build

# === Stage 2: Production (nginx) ===
FROM nginx:alpine

# Копируем собранную статику
COPY --from=builder /app/dist /usr/share/nginx/html

# Копируем конфигурацию nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]

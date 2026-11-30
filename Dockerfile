
FROM node:22-alpine AS development-dependencies-env
WORKDIR /app
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

FROM node:22-alpine AS production-dependencies-env
WORKDIR /app
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --omit=dev

FROM node:22-alpine AS build-env
WORKDIR /app
COPY frontend/ ./
COPY --from=development-dependencies-env /app/node_modules ./node_modules
RUN npm run build

FROM node:22-alpine
WORKDIR /app
COPY frontend/package.json frontend/package-lock.json ./
COPY --from=production-dependencies-env /app/node_modules ./node_modules
COPY --from=build-env /app/build ./build

EXPOSE 3000
CMD ["npm", "run", "start"]

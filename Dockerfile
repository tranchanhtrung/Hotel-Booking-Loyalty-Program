# Stage 1: Build phase
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package manifests and install all dependencies
COPY package*.json ./
RUN npm ci

# Copy full application code and build client + server bundle
COPY . .
RUN npm run build

# Stage 2: Production runtime
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

# Copy built distribution files and package.json
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/schema.sql ./

# Install production dependencies only
RUN npm ci --only=production

EXPOSE 3000

# Start compiled CommonJS server
CMD ["node", "dist/server.cjs"]

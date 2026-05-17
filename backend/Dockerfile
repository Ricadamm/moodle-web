# ── Stage 1: install dependencies ────────────────────────────
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev

# ── Stage 2: final image ──────────────────────────────────────
FROM node:20-alpine
WORKDIR /app

# Copy installed deps from stage 1
COPY --from=deps /app/node_modules ./node_modules

# Copy source
COPY . .

# Ensure uploads dir exists
RUN mkdir -p uploads

# Azure Container Apps injects PORT env var; fall back to 3000
EXPOSE 3000

CMD ["node", "server.js"]

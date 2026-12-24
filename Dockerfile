# syntax=docker/dockerfile:1

# ── 1. ติดตั้ง package ────────────────────────────────
FROM node:24-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# ── 2. build ──────────────────────────────────────────
FROM node:24-slim AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# ค่า NEXT_PUBLIC_* ถูกฝังลงในโค้ดตอน build จึงต้องส่งเข้ามาตอนนี้
# (เป็นค่าเปิดเผยได้ ห้ามส่ง secret ผ่าน ARG)
ARG NEXT_PUBLIC_SUPABASE_URL
ARG NEXT_PUBLIC_SUPABASE_ANON_KEY
ARG SITE_HOST
ENV NEXT_PUBLIC_SUPABASE_URL=$NEXT_PUBLIC_SUPABASE_URL
ENV NEXT_PUBLIC_SUPABASE_ANON_KEY=$NEXT_PUBLIC_SUPABASE_ANON_KEY
ENV SITE_HOST=$SITE_HOST
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# ── 3. image ที่ใช้รันจริง ─────────────────────────────
FROM node:24-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
# Cloud Run ส่ง PORT มาให้ (ค่าเริ่มต้น 8080)
ENV PORT=8080
ENV HOSTNAME=0.0.0.0

COPY --from=builder /app/public ./public
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static

USER node
EXPOSE 8080
CMD ["node", "server.js"]

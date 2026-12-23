FROM node:22-alpine AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS deps
COPY package.json package-lock.json ./
# --include=dev: Coolify injects NODE_ENV=production at build time, which would
# otherwise make npm omit devDependencies (@tailwindcss/postcss, typescript, tsx)
# and fail `next build` with "Cannot find module '@tailwindcss/postcss'".
RUN npm ci --include=dev

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Build-time public env (NEXT_PUBLIC_*) must be present at build; runtime secrets are injected by Coolify.
ARG NEXT_PUBLIC_SITE_URL=http://localhost:3000
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
RUN npm run build

FROM base AS runner
ENV NODE_ENV=production
# Mongo tools + scp so backup scripts can run from the app container via Coolify scheduled tasks.
RUN apk add --no-cache mongodb-tools openssh-client \
  && addgroup -S nodejs \
  && adduser -S nextjs -G nodejs \
  && mkdir -p /app/media /app/.next/cache/images /backups \
  && chown -R nextjs:nodejs /app/media /app/.next/cache/images /backups
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
# Runtime config: without next.config.mjs, `next start` has no images.remotePatterns
# and the optimizer rejects every remote image URL with 400 "url parameter is not allowed".
COPY --from=builder /app/next.config.mjs ./next.config.mjs
COPY --from=builder /app/postcss.config.mjs ./postcss.config.mjs
COPY --from=builder /app/public ./public
# Source needed by seed/create-admin/backup scripts run from the Coolify terminal:
COPY --from=builder /app/payload.config.ts ./payload.config.ts
COPY --from=builder /app/tsconfig.json ./tsconfig.json
COPY --from=builder /app/data ./data
COPY --from=builder /app/config ./config
COPY --from=builder /app/src ./src
COPY --from=builder /app/scripts ./scripts
RUN chown -R nextjs:nodejs /app/.next /app/media /app/scripts
USER nextjs
EXPOSE 3000
CMD ["npm", "run", "start", "--", "-p", "3000"]

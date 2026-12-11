FROM node:22-bookworm-slim AS dependencies
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl python3 make g++ && rm -rf /var/lib/apt/lists/*
COPY package.json ./
RUN npm install

FROM dependencies AS builder
WORKDIR /app
COPY . .
RUN npm run build

FROM node:22-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
EXPOSE 3000
CMD ["node", "server.js"]

FROM dependencies AS migrate
WORKDIR /app
COPY prisma ./prisma
COPY prisma.config.ts package.json tsconfig.json ./
RUN npx prisma generate
CMD ["npm", "run", "db:deploy"]

# One-off operational commands (seed, admin bootstrap, cleanup). This target
# deliberately includes dev tooling such as tsx and the Prisma CLI.
FROM dependencies AS tools
WORKDIR /app
COPY . .
RUN npm run db:generate
ENTRYPOINT ["npm"]
CMD ["run", "db:seed"]

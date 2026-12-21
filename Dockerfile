# Build the static site, then serve it from a tiny Node image.
#   docker build -t aisled .
#   docker run --rm -p 3000:3000 aisled

# Bun version matches packageManager in package.json.
FROM oven/bun:1.4.5 AS build
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
RUN bun run build

# Node.js 24 LTS serves the built site.
FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=3000 HOST=0.0.0.0
COPY --from=build /app/dist ./dist
COPY server.mjs ./
USER node
EXPOSE 3000
CMD ["node", "server.mjs"]

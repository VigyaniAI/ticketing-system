# Build stage
FROM node:20-slim AS build

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

# Production stage
FROM node:20-slim

WORKDIR /app

COPY package*.json ./
RUN npm install --omit=dev

COPY --from=build /app/dist ./dist
# If you have static assets or other folders to copy, add them here
# COPY --from=build /app/public ./public

# Port configuration - default to 3000, can be overridden at runtime
ARG PORT=3000
ENV PORT=${PORT}

# Expose the port (for documentation purposes)
EXPOSE ${PORT}

# Install curl for healthcheck
RUN apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/*

# Environment variables like MONGODB_URI, NODE_ENV, PORT 
# should be passed via docker-compose env_file or -e flag at runtime
# Do NOT copy .env file into the image for security reasons

# Healthcheck to monitor container health
HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
    CMD curl -f http://localhost:${PORT}/api/tickets/health || exit 1

CMD ["npm", "start"]

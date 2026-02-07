# World Map Explorer v2 - Dockerfile
# Copyright (c) 2023-25 Zendalona
# This software is licensed under the GPL-3.0 License.

# Multi-stage build for optimized production image
FROM node:20-alpine AS base

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production 2>/dev/null || npm install --production

# Copy application code
COPY . .

# Production stage
FROM node:20-alpine AS production

# Create non-root user for security
RUN addgroup -g 1001 -S nodejs && \
    adduser -S wme -u 1001

WORKDIR /app

# Copy from base stage
COPY --from=base --chown=wme:nodejs /app .

# Switch to non-root user
USER wme

# Expose the application port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3000/ || exit 1

# Start the application
CMD ["node", "server.js"]

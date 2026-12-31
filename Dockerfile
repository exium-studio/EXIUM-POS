# Stage 1: Build
FROM node:20-slim AS builder

WORKDIR /app

# Copy package files (package-lock.json is optional)
COPY package.json package-lock.json* ./

# Install dependencies with --ignore-scripts to prevent esbuild postinstall ETXTBSY on overlayfs
RUN if [ -f package-lock.json ]; then \
      npm ci --ignore-scripts || npm install --ignore-scripts; \
    else \
      npm install --ignore-scripts; \
    fi

# Copy the rest of the application code
COPY . .

# Build frontend and backend bundle
RUN npm run build

# Remove devDependencies (vite, esbuild, typescript, etc.) before copying to runner stage
RUN npm prune --omit=dev --ignore-scripts

# Stage 2: Runner
FROM node:20-slim

WORKDIR /app

# Set production environment
ENV NODE_ENV=production
ENV PORT=4000

# Copy production runtime files from builder (avoids running npm ci in Stage 2)
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist

# Create directory for persistent local database fallback
RUN mkdir -p server/data

# Expose port
EXPOSE 4000

# Run the server
CMD ["node", "dist/server.cjs"]

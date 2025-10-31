# ==========================
# Stage 1: Base for dev and prod
# ==========================
FROM node:20-alpine AS base
WORKDIR /app

# Install bash and git for dev tasks
RUN apk add --no-cache bash git

# Copy package files
COPY package.json package-lock.json ./

# ==========================
# Stage 2: Development image
# ==========================
FROM base AS development

# Install all dependencies
RUN npm install

# Copy app code and tests
COPY . .

# Enable Node source maps for debugging
ENV NODE_OPTIONS="--enable-source-maps"
ENV NODE_ENV=development

# Expose dev server port
EXPOSE 3000

# Run dev server
CMD ["npm", "run", "dev"]

# ==========================
# Stage 3: Production image (Static Hosting)
# ==========================
FROM base AS production

# Only install production dependencies
RUN npm ci --omit=dev

# Copy all source files needed for build
COPY . .

# Build static export (Next.js)
RUN npm run build

# Set environment variable
ENV NODE_ENV=production

# Expose port for NGINX reverse proxy
EXPOSE 3000

# Install serve to serve static files
RUN npm install -g serve

# Serve the exported static site from the 'out' folder
CMD ["serve", "-s", "out", "-l", "3000"]

# Dockerfile
FROM node:20-alpine

WORKDIR /app

# Install bash and git
RUN apk add --no-cache bash git

# Copy package files first for caching
COPY package.json package-lock.json ./

# Install dependencies
RUN npm install

# Copy app code
COPY . .

# Copy tests for CI
COPY jest.config.js ./
COPY ./tests ./tests

# Enable Node source maps for debugging
ENV NODE_OPTIONS="--enable-source-maps"

# Run dev server
CMD ["npm", "run", "dev"]

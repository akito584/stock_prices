# Node.js 20 (LTS) Alpine - Required for Next.js 16+
FROM node:20-alpine

WORKDIR /app

# Install dependencies
COPY package.json package-lock.json ./
RUN npm ci

# Copy source (This will be overwritten by bind mount in dev, but good for build)
COPY . .

# Expose Next.js default port
EXPOSE 3000

# Start development server
CMD ["npm", "run", "dev"]

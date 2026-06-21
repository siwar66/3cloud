FROM node:20-alpine

WORKDIR /app

# Install dependencies first (layer cache)
COPY package*.json ./
RUN npm ci --only=production

# Copy source
COPY src/       ./src/
COPY migrations/ ./migrations/

EXPOSE 5000

# Run migration then start the server
CMD ["sh", "-c", "node src/db/migrate.js && node src/app.js"]

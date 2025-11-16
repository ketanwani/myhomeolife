# Frontend Dockerfile for HomeoCare Next.js Application - Simplified

FROM node:18-alpine

WORKDIR /app

# Copy package files and install dependencies
COPY package.json ./
RUN npm install

# Copy application code
COPY . .

# Set environment variables
ENV NEXT_PUBLIC_API_URL=http://localhost:8000/api

# Expose port
EXPOSE 3000

# Start the application in development mode (for easier setup)
CMD npm run dev

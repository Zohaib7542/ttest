
# Use Node.js 24 Alpine as the base image
FROM node:24-alpine

# Set working directory inside container
WORKDIR /app

# Copy dependency files
COPY package*.json ./

# Install production dependencies
RUN npm ci --omit=dev

# Copy application source code
COPY server.js ./

# Document the application port
EXPOSE 3000

# Start the application
CMD ["npm", "start"]

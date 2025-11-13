# Use Node 20 Alpine for a small base image
FROM node:20-alpine

# Set working directory
WORKDIR /usr/src/app

# Copy package files first (for layer caching)
COPY package*.json ./

# Install dependencies
RUN npm install --omit=dev

# Copy source code
COPY . .

# Build the TypeScript source
RUN npm run build

# Expose the app port
EXPOSE 3001

# Start the app in production mode
CMD ["npm", "run", "start:prod"]

FROM node:20-alpine

# Create app directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Build the project
RUN npm run build

# Make the monitoring script executable
RUN chmod +x ./scripts/monitor-connections.sh

# Expose the port
EXPOSE 3456

# Create a volume for logs
VOLUME ["/root/.claude-code-router/logs"]

# Default command
CMD ["node", "dist/cli.js", "start"]
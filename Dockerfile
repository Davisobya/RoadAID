FROM node:18

WORKDIR /app

# Copy package files first
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy everything else
COPY . .

# Expose port for Metro bundler
EXPOSE 8081

# Start the Metro bundler
CMD ["npm", "start"]
#!/bin/bash

# Todo App Quick Setup Script
echo "🚀 Setting up Full-Stack Todo Application..."

# Create project structure
echo "📁 Creating project structure..."
mkdir -p todo-app/{backend/src/{config,middleware,models,routes,utils},frontend/src/{components/{ui,pages},config,hooks,services,lib},keycloak}
cd todo-app

# Create Docker Compose
echo "🐳 Creating docker-compose.yml..."
cat > docker-compose.yml << 'EOF'
version: '3.8'

services:
  postgres:
    image: postgres:16-alpine
    container_name: todo-postgres
    environment:
      POSTGRES_DB: tododb
      POSTGRES_USER: todouser
      POSTGRES_PASSWORD: todopass123
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./init-db.sql:/docker-entrypoint-initdb.d/init-db.sql
    networks:
      - todo-network
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U todouser -d tododb"]
      interval: 10s
      timeout: 5s
      retries: 5

  keycloak-postgres:
    image: postgres:16-alpine
    container_name: keycloak-postgres
    environment:
      POSTGRES_DB: keycloak
      POSTGRES_USER: keycloak
      POSTGRES_PASSWORD: keycloak123
    volumes:
      - keycloak_postgres_data:/var/lib/postgresql/data
    networks:
      - todo-network
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U keycloak -d keycloak"]
      interval: 10s
      timeout: 5s
      retries: 5

  keycloak:
    image: quay.io/keycloak/keycloak:26.0.7
    container_name: todo-keycloak
    command: start-dev
    environment:
      KC_DB: postgres
      KC_DB_URL: jdbc:postgresql://keycloak-postgres:5432/keycloak
      KC_DB_USERNAME: keycloak
      KC_DB_PASSWORD: keycloak123
      KEYCLOAK_ADMIN: admin
      KEYCLOAK_ADMIN_PASSWORD: admin123
      KC_HTTP_PORT: 8080
      KC_HOSTNAME_STRICT: false
      KC_HOSTNAME_STRICT_HTTPS: false
    ports:
      - "8080:8080"
    depends_on:
      keycloak-postgres:
        condition: service_healthy
    networks:
      - todo-network
    healthcheck:
      test: ["CMD-SHELL", "curl -f http://localhost:8080/health/ready || exit 1"]
      interval: 30s
      timeout: 10s
      retries: 5
      start_period: 60s

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: todo-backend
    environment:
      NODE_ENV: development
      PORT: 3001
      DB_HOST: postgres
      DB_PORT: 5432
      DB_NAME: tododb
      DB_USER: todouser
      DB_PASSWORD: todopass123
      KEYCLOAK_URL: http://keycloak:8080
      KEYCLOAK_REALM: todo-realm
      KEYCLOAK_CLIENT_ID: todo-backend
    ports:
      - "3001:3001"
    depends_on:
      postgres:
        condition: service_healthy
      keycloak:
        condition: service_healthy
    networks:
      - todo-network
    volumes:
      - ./backend:/app
      - /app/node_modules

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    container_name: todo-frontend
    environment:
      VITE_API_URL: http://localhost:3001
      VITE_KEYCLOAK_URL: http://localhost:8080
      VITE_KEYCLOAK_REALM: todo-realm
      VITE_KEYCLOAK_CLIENT_ID: todo-frontend
    ports:
      - "5173:5173"
    depends_on:
      - backend
    networks:
      - todo-network
    volumes:
      - ./frontend:/app
      - /app/node_modules

networks:
  todo-network:
    driver: bridge

volumes:
  postgres_data:
  keycloak_postgres_data:
EOF

# Create init-db.sql
echo "📊 Creating database schema..."
cat > init-db.sql << 'EOF'
CREATE TABLE IF NOT EXISTS todos (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    completed BOOLEAN DEFAULT FALSE,
    user_id VARCHAR(255) NOT NULL,
    created_by VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_todos_user_id ON todos(user_id);

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_todos_updated_at BEFORE UPDATE ON todos
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
EOF

# Setup backend
echo "⚙️  Setting up backend..."
cd backend

# Create package.json
cat > package.json << 'EOF'
{
  "name": "todo-backend",
  "version": "1.0.0",
  "description": "Todo app backend with Keycloak",
  "main": "dist/server.js",
  "scripts": {
    "dev": "ts-node-dev --respawn --transpile-only src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "pg": "^8.11.3",
    "express-session": "^1.18.0",
    "axios": "^1.6.2"
  },
  "devDependencies": {
    "@types/express": "^4.17.21",
    "@types/cors": "^2.8.17",
    "@types/node": "^20.10.5",
    "@types/pg": "^8.10.9",
    "@types/express-session": "^1.18.0",
    "typescript": "^5.3.3",
    "ts-node-dev": "^2.0.0"
  }
}
EOF

# Create tsconfig.json
cat > tsconfig.json << 'EOF'
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "lib": ["ES2020"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "moduleResolution": "node"
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules"]
}
EOF

# Create Dockerfile
cat > Dockerfile << 'EOF'
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3001
CMD ["npm", "run", "dev"]
EOF

echo "✅ Backend structure created"

# Setup frontend
cd ../
echo "🎨 Setting up frontend..."

# Use Vite to create React + TypeScript project
npm create vite@latest frontend -- --template react-ts

cd frontend

# Install dependencies
npm install @radix-ui/react-dialog @radix-ui/react-dropdown-menu @radix-ui/react-label @radix-ui/react-select @radix-ui/react-slot @radix-ui/react-toast
npm install class-variance-authority clsx tailwind-merge lucide-react
npm install keycloak-js axios react-router-dom
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# Create Dockerfile
cat > Dockerfile << 'EOF'
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 5173
CMD ["npm", "run", "dev"]
EOF

# Create .env
cat > .env << 'EOF'
VITE_API_URL=http://localhost:3001
VITE_KEYCLOAK_URL=http://localhost:8080
VITE_KEYCLOAK_REALM=todo-realm
VITE_KEYCLOAK_CLIENT_ID=todo-frontend
EOF

echo "✅ Frontend structure created"

# Create Keycloak realm
cd ../keycloak
echo "🔐 Creating Keycloak realm configuration..."

cat > realm-export.json << 'EOF'
{
  "realm": "todo-realm",
  "enabled": true,
  "sslRequired": "none",
  "registrationAllowed": true,
  "loginWithEmailAllowed": true,
  "duplicateEmailsAllowed": false,
  "resetPasswordAllowed": true,
  "editUsernameAllowed": false,
  "bruteForceProtected": true,
  "clients": [
    {
      "clientId": "todo-frontend",
      "enabled": true,
      "publicClient": true,
      "redirectUris": ["http://localhost:5173/*"],
      "webOrigins": ["http://localhost:5173"],
      "standardFlowEnabled": true,
      "directAccessGrantsEnabled": true
    },
    {
      "clientId": "todo-backend",
      "enabled": true,
      "publicClient": false,
      "serviceAccountsEnabled": true,
      "directAccessGrantsEnabled": true
    }
  ],
  "roles": {
    "realm": [
      {"name": "user", "description": "Standard user role"},
      {"name": "manager", "description": "Manager role with team oversight"},
      {"name": "admin", "description": "Administrator role with full access"}
    ]
  },
  "users": [
    {
      "username": "admin",
      "email": "admin@todo.com",
      "firstName": "Admin",
      "lastName": "User",
      "enabled": true,
      "emailVerified": true,
      "credentials": [{"type": "password", "value": "admin123"}],
      "realmRoles": ["admin", "manager", "user"]
    },
    {
      "username": "manager",
      "email": "manager@todo.com",
      "firstName": "Manager",
      "lastName": "User",
      "enabled": true,
      "emailVerified": true,
      "credentials": [{"type": "password", "value": "manager123"}],
      "realmRoles": ["manager", "user"]
    },
    {
      "username": "user",
      "email": "user@todo.com",
      "firstName": "Regular",
      "lastName": "User",
      "enabled": true,
      "emailVerified": true,
      "credentials": [{"type": "password", "value": "user123"}],
      "realmRoles": ["user"]
    }
  ]
}
EOF

cd ../

echo ""
echo "✅ Project structure created successfully!"
echo ""
echo "📝 Next steps:"
echo "1. Copy all the TypeScript/React files from the documentation to their respective folders"
echo "2. Install backend dependencies: cd backend && npm install"
echo "3. Start services: docker-compose up -d"
echo "4. Wait 60 seconds for Keycloak to initialize"
echo "5. Import Keycloak realm: http://localhost:8080 (admin/admin123)"
echo "6. Access app: http://localhost:5173"
echo ""
echo "Test accounts:"
echo "  admin@todo.com / admin123 (full access)"
echo "  manager@todo.com / manager123 (manager + user)"
echo "  user@todo.com / user123 (user only)"
echo ""
echo "🎉 Happy coding!"

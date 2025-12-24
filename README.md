
### `frontend/.env`:

```env
VITE_API_URL=http://localhost:3001
VITE_KEYCLOAK_URL=http://localhost:8080
VITE_KEYCLOAK_REALM=todo-realm
VITE_KEYCLOAK_CLIENT_ID=todo-frontend
```

## Keycloak Realm Configuration

### `keycloak/realm-export.json`:

```json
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
      {
        "name": "user",
        "description": "Standard user role"
      },
      {
        "name": "manager",
        "description": "Manager role with team oversight"
      },
      {
        "name": "admin",
        "description": "Administrator role with full access"
      }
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
      "credentials": [
        {
          "type": "password",
          "value": "admin123"
        }
      ],
      "realmRoles": ["admin", "manager", "user"]
    },
    {
      "username": "manager",
      "email": "manager@todo.com",
      "firstName": "Manager",
      "lastName": "User",
      "enabled": true,
      "emailVerified": true,
      "credentials": [
        {
          "type": "password",
          "value": "manager123"
        }
      ],
      "realmRoles": ["manager", "user"]
    },
    {
      "username": "user",
      "email": "user@todo.com",
      "firstName": "Regular",
      "lastName": "User",
      "enabled": true,
      "emailVerified": true,
      "credentials": [
        {
          "type": "password",
          "value": "user123"
        }
      ],
      "realmRoles": ["user"]
    }
  ]
}
```

## Build & Run Instructions

### Step 1: Start All Services

```bash
# From project root
docker-compose up -d

# Wait for services to be healthy (about 30-60 seconds)
docker-compose ps
```

### Step 2: Configure Keycloak

1. Access Keycloak admin console: http://localhost:8080
2. Login with admin/admin123
3. Import realm:
   - Click "Create Realm" → Select file → `keycloak/realm-export.json`
   - Click "Create"

**OR manually configure:**

1. Create realm "todo-realm"
2. Create client "todo-frontend":
   - Client type: OpenID Connect
   - Client ID: todo-frontend
   - Valid redirect URIs: http://localhost:5173/*
   - Web origins: http://localhost:5173
3. Create client "todo-backend":
   - Client ID: todo-backend
   - Client authentication: ON
4. Create roles: user, manager, admin
5. Create test users:
   - admin@todo.com (password: admin123) - roles: admin, manager, user
   - manager@todo.com (password: manager123) - roles: manager, user
   - user@todo.com (password: user123) - roles: user

### Step 3: Access Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001
- **Keycloak**: http://localhost:8080
- **PostgreSQL**: localhost:5432

### Test Accounts

| Email | Password | Roles | Access |
|-------|----------|-------|--------|
| admin@todo.com | admin123 | admin, manager, user | All dashboards |
| manager@todo.com | manager123 | manager, user | User + Manager dashboards |
| user@todo.com | user123 | user | User dashboard only |

### Development Workflow

```bash
# View logs
docker-compose logs -f

# Restart specific service
docker-compose restart backend
docker-compose restart frontend

# Rebuild after code changes
docker-compose down
docker-compose up --build

# Access database
docker exec -it todo-postgres psql -U todouser -d tododb

PS F:\todo-appV4\todo-app> docker exec -it todo-postgres psql -U todouser -d tododb
psql (16.11)
Type "help" for help.

tododb=# \dt
         List of relations
 Schema | Name  | Type  |  Owner
--------+-------+-------+----------
 public | todos | table | todouser
(1 row)

tododb=# SELECT * FROM todos;
 id | title  | description | completed |               user_id                |  created_by   |         created_at         |         updated_at
----+--------+-------------+-----------+--------------------------------------+---------------+----------------------------+----------------------------
  1 | test 1 | test 1      | f         | 87f9f7f4-9029-4aad-8d66-4dcfd124ca64 | user@todo.com | 2025-12-21 19:54:40.581811 | 2025-12-21 19:54:40.581811
(1 row)
tododb=#
```


# Stop all services
docker-compose down

# Clean everything (including volumes)
docker-compose down -v
```

## Project Features

### ✅ Security
- Keycloak OAuth2/OIDC authentication
- JWT token-based API security
- Role-based access control (RBAC)
- Automatic token refresh
- Protected routes

### ✅ Multi-Dashboard
- **User Dashboard**: Personal todo management
- **Manager Dashboard**: Team oversight with statistics
- **Admin Dashboard**: System-wide access and analytics

### ✅ Technology Stack
- Frontend: React 18 + TypeScript + Vite
- UI: shadcn/ui components + Tailwind CSS
- Backend: Node.js + Express + TypeScript
- Database: PostgreSQL 16
- Auth: Keycloak 26.4.7
- Containerization: Docker & Docker Compose

### ✅ Features
- Create, read, update, delete todos
- Mark todos as complete/incomplete
- Real-time statistics
- User-specific data isolation
- Admin can view all todos
- Responsive modern UI
- Secure API endpoints

## Troubleshooting

### Keycloak not starting
```bash
# Check logs
docker logs todo-keycloak

# Ensure keycloak-postgres is running
docker ps | grep keycloak-postgres
```

### Frontend can't connect to backend
- Verify backend is running: `curl http://localhost:3001/health`
- Check CORS settings in `backend/src/server.ts`
- Verify `.env` file in frontend

### Database connection issues
```bash
# Test connection
docker exec -it todo-postgres psql -U todouser -d tododb -c "SELECT 1"
```

### Token verification fails
- Ensure Keycloak realm is created
- Verify client IDs match in all configs
- Check redirect URIs in Keycloak client settings

## Next Steps for Extension

1. **Add file uploads** for todos
2. **Implement todo categories/tags**
3. **Add due dates and reminders**
4. **Create todo comments/collaboration**
5. **Add email notifications**
6. **Implement audit logs**
7. **Add data export features**
8. **Create mobile app** with same backend

This is a production-ready foundation that's modular and extensible!
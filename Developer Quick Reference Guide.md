# Developer Quick Reference Guide

## Common Development Tasks

### 🚀 Starting the Application

```bash
# Start all services
docker-compose up -d

# Watch logs
docker-compose logs -f

# Stop everything
docker-compose down
```

### 🔧 Making Changes

#### After Changing Backend Code:
```bash
# Restart backend container
docker-compose restart backend

# Or rebuild if you changed package.json
docker-compose up --build backend -d
```

#### After Changing Frontend Code:
```bash
# Usually auto-reloads, but if not:
cd frontend
rm -rf node_modules/.vite
npm run dev
```

### 🗄️ Database Operations

#### Access Database:
```bash
docker exec -it todo-postgres psql -U todouser -d tododb
```

#### Common SQL Commands:
```sql
-- See all tables
\dt

-- See table structure
\d todos

-- See all todos
SELECT * FROM todos;

-- Delete all todos
DELETE FROM todos;

-- Exit
\q
```

#### Add New Column:
```sql
ALTER TABLE todos ADD COLUMN new_field VARCHAR(255);
```

#### Remove Column:
```sql
ALTER TABLE todos DROP COLUMN field_name;
```

### 🐛 Debugging

#### Check if services are running:
```bash
docker-compose ps
```

#### View backend logs:
```bash
docker-compose logs backend | tail -50
```

#### View frontend logs:
```bash
# Frontend logs are in your terminal where npm run dev is running
```

#### Check Keycloak:
```bash
docker-compose logs keycloak | tail -50
```

#### Test backend endpoint manually:
```bash
# Health check
curl http://localhost:3001/health

# Get todos (needs auth token)
curl http://localhost:3001/api/todos \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 📝 Code Patterns

#### Adding a New API Endpoint:

**1. Backend Route (`backend/src/routes/todos.ts`):**
```typescript
router.get('/my-endpoint', authenticate, async (req, res) => {
  try {
    // Your logic here
    res.json({ message: 'Success' });
  } catch (error) {
    res.status(500).json({ error: 'Failed' });
  }
});
```

**2. Frontend API Call (`frontend/src/services/api.ts`):**
```typescript
export const todoApi = {
  // ... existing methods
  myNewEndpoint: () => api.get('/api/todos/my-endpoint'),
};
```

**3. Use in Component:**
```typescript
const handleClick = async () => {
  const response = await todoApi.myNewEndpoint();
  console.log(response.data);
};
```

#### Adding a New Page:

**1. Create page file (`frontend/src/pages/MyNewPage.tsx`):**
```typescript
export default function MyNewPage() {
  return (
    <div>
      <h1>My New Page</h1>
    </div>
  );
}
```

**2. Add route (`frontend/src/App.tsx`):**
```typescript
import MyNewPage from './pages/MyNewPage';

// Inside Routes:
<Route path="/my-page" element={<MyNewPage />} />
```

**3. Add navigation link (`frontend/src/components/Navigation.tsx`):**
```typescript
const links = [
  // ... existing links
  { to: '/my-page', label: 'My Page', icon: Home, roles: ['user'] },
];
```

### 🎨 Styling Components

#### Using Tailwind CSS:
```typescript
// Spacing
<div className="p-4">           {/* padding all sides */}
<div className="px-4 py-2">     {/* padding x and y */}
<div className="m-4">           {/* margin */}

// Colors
<div className="bg-blue-500">   {/* background */}
<div className="text-white">    {/* text color */}

// Layout
<div className="flex">          {/* flexbox */}
<div className="grid">          {/* grid */}
<div className="space-y-4">     {/* vertical spacing */}

// Responsive
<div className="hidden md:block"> {/* hide on mobile */}
```

### 🔐 Working with Authentication

#### Check if user has role:
```typescript
// Frontend
const { hasRole } = useAuth();
if (hasRole('admin')) {
  // Show admin content
}

// Backend
if (req.user.roles.includes('admin')) {
  // Allow admin action
}
```

#### Protect a route (Backend):
```typescript
import { authorize } from '../middleware/rbac';

router.get('/admin-only', 
  authenticate,           // Must be logged in
  authorize(['admin']),   // Must be admin
  async (req, res) => {
    // Admin-only logic
  }
);
```

### 📊 Working with State

#### Simple state:
```typescript
const [value, setValue] = useState('');
setValue('new value');
```

#### Loading state:
```typescript
const [loading, setLoading] = useState(false);

const fetchData = async () => {
  setLoading(true);
  try {
    const data = await api.getData();
    // Use data
  } finally {
    setLoading(false);
  }
};
```

#### List state:
```typescript
const [items, setItems] = useState([]);

// Add item
setItems([...items, newItem]);

// Remove item
setItems(items.filter(item => item.id !== idToRemove));

// Update item
setItems(items.map(item => 
  item.id === idToUpdate ? { ...item, ...updates } : item
));
```

### 🧪 Testing Features

#### Manual Testing Checklist:
1. ✅ Create works
2. ✅ Read/Display works
3. ✅ Update works
4. ✅ Delete works
5. ✅ Error handling works (try invalid data)
6. ✅ Permissions work (test different roles)
7. ✅ UI looks good on mobile

### 🆘 Common Issues

#### "Cannot find module" error:
```bash
# Install dependencies
cd frontend  # or backend
npm install
```

#### Changes not showing:
```bash
# Clear cache
rm -rf node_modules/.vite  # frontend
docker-compose restart backend  # backend
```

#### Database error:
```bash
# Check if database is running
docker-compose ps postgres

# Restart database
docker-compose restart postgres
```

#### 401 Unauthorized:
- Check if you're logged in
- Check if token is being sent
- Check backend logs for auth errors

### 📚 File Naming Conventions

```
Components:      PascalCase.tsx    (TodoList.tsx)
Utilities:       camelCase.ts      (formatDate.ts)
API endpoints:   kebab-case        (/api/todo-items)
CSS classes:     kebab-case        (todo-item-card)
```

### 🎯 Git Workflow (If using version control)

```bash
# Save your changes
git add .
git commit -m "Add priority field to todos"
git push

# Before starting new work
git pull

# Create a branch for new feature
git checkout -b feature/due-dates
```

### 💡 Pro Tips

1. **Always test locally before deploying**
2. **Use console.log() liberally for debugging**
3. **Check browser DevTools Network tab for API errors**
4. **Keep backend and frontend terminals visible**
5. **Comment your code for future you**
6. **Use meaningful variable names**
7. **Break large components into smaller ones**
8. **Validate user input on both frontend and backend**

### 🔗 Useful Resources

- **React Docs**: https://react.dev
- **Tailwind CSS**: https://tailwindcss.com/docs
- **TypeScript**: https://www.typescriptlang.org/docs
- **Express.js**: https://expressjs.com
- **PostgreSQL**: https://www.postgresql.org/docs
- **shadcn/ui**: https://ui.shadcn.com

---

## Feature Development Checklist

When adding a new feature, follow these steps:

- [ ] **1. Plan** - Write down what the feature does
- [ ] **2. Database** - Add/modify tables if needed
- [ ] **3. Backend Model** - Update data operations
- [ ] **4. Backend Routes** - Add API endpoints
- [ ] **5. Backend Test** - Test with curl or Postman
- [ ] **6. Frontend Types** - Update TypeScript interfaces
- [ ] **7. Frontend API** - Add API call functions
- [ ] **8. Frontend UI** - Create/update components
- [ ] **9. Frontend Test** - Test in browser
- [ ] **10. Polish** - Add loading states, error handling, validation
- [ ] **11. Review** - Check code quality
- [ ] **12. Document** - Add comments, update README

---

Remember: Programming is 10% writing code and 90% debugging. Don't get discouraged - every developer spends most of their time fixing things! 🚀
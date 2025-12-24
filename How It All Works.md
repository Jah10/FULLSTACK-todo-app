# Complete Full-Stack Tutorial - Understanding Your Todo App

## Table of Contents
1. [System Architecture Overview](#architecture)
2. [How Data Flows](#data-flow)
3. [Frontend Explained](#frontend)
4. [Backend Explained](#backend)
5. [Database Explained](#database)
6. [Authentication Explained](#authentication)
7. [Adding a New Feature - Step by Step](#new-feature)

---

## 1. System Architecture Overview {#architecture}

### The Big Picture

Your application has 5 main components:

```
┌─────────────┐
│   Browser   │ ← You interact here
│  (Frontend) │
└──────┬──────┘
       │
       │ HTTP Requests
       ▼
┌─────────────┐
│   Backend   │ ← Processes logic
│  (Node.js)  │
└──────┬──────┘
       │
       ├─────────────┐
       │             │
       ▼             ▼
┌──────────┐   ┌──────────┐
│ Database │   │ Keycloak │ ← Authentication
│(Postgres)│   │  (Auth)  │
└──────────┘   └──────────┘
```

### What Each Component Does:

**1. Frontend (React App)**
- What you see and interact with
- Runs in your web browser
- Built with React + TypeScript
- Located in: `frontend/src/`

**2. Backend (API Server)**
- Processes requests from frontend
- Talks to database
- Enforces business rules
- Built with Node.js + Express
- Located in: `backend/src/`

**3. Database (PostgreSQL)**
- Stores all your data (todos, users, etc.)
- Like an Excel spreadsheet with rules
- Data is stored in tables

**4. Keycloak (Authentication)**
- Manages user logins
- Creates secure tokens
- Handles passwords

**5. Docker**
- Packages everything together
- Makes it easy to run all components

---

## 2. How Data Flows {#data-flow}

### Example: User Creates a Todo

Let's trace what happens when you click "Create Todo":

```
Step 1: USER ACTION
┌────────────────────────────────────────┐
│ User types "Buy milk" and clicks Create│
└────────────┬───────────────────────────┘
             │
             ▼
Step 2: FRONTEND (React Component)
┌────────────────────────────────────────┐
│ CreateTodoDialog.tsx                   │
│ - Captures the input                   │
│ - Calls handleCreateTodo function      │
└────────────┬───────────────────────────┘
             │
             ▼
Step 3: FRONTEND (API Service)
┌────────────────────────────────────────┐
│ services/api.ts                        │
│ - Prepares HTTP request                │
│ - Adds authentication token            │
│ - Sends to: POST /api/todos            │
└────────────┬───────────────────────────┘
             │
             │ HTTP Request over Network
             ▼
Step 4: BACKEND (Server)
┌────────────────────────────────────────┐
│ server.ts                              │
│ - Receives request                     │
│ - Routes to: /api/todos                │
└────────────┬───────────────────────────┘
             │
             ▼
Step 5: BACKEND (Authentication)
┌────────────────────────────────────────┐
│ middleware/auth.ts                     │
│ - Checks if user is logged in          │
│ - Decodes JWT token                    │
│ - Extracts user ID and roles           │
└────────────┬───────────────────────────┘
             │
             ▼
Step 6: BACKEND (Route Handler)
┌────────────────────────────────────────┐
│ routes/todos.ts                        │
│ - Validates data (title required?)     │
│ - Calls TodoModel.create()             │
└────────────┬───────────────────────────┘
             │
             ▼
Step 7: BACKEND (Database Model)
┌────────────────────────────────────────┐
│ models/todo.ts                         │
│ - Builds SQL query                     │
│ - Sends to database                    │
└────────────┬───────────────────────────┘
             │
             ▼
Step 8: DATABASE
┌────────────────────────────────────────┐
│ PostgreSQL                             │
│ - Executes: INSERT INTO todos...      │
│ - Returns new todo with ID             │
└────────────┬───────────────────────────┘
             │
             │ Response travels back up
             ▼
Step 9: BACKEND responds to FRONTEND
┌────────────────────────────────────────┐
│ Returns JSON:                          │
│ { id: 1, title: "Buy milk", ... }     │
└────────────┬───────────────────────────┘
             │
             ▼
Step 10: FRONTEND updates UI
┌────────────────────────────────────────┐
│ UserDashboard.tsx                      │
│ - Receives new todo                    │
│ - Adds to todos list                   │
│ - React re-renders the page            │
│ - User sees "Buy milk" appear!         │
└────────────────────────────────────────┘
```

---

## 3. Frontend Explained {#frontend}

### Frontend File Structure

```
frontend/src/
├── main.tsx              ← Entry point (starts app)
├── App.tsx               ← Main component (routing)
├── index.css             ← Global styles
│
├── context/
│   └── AuthContext.tsx   ← Authentication state
│
├── components/           ← Reusable UI pieces
│   ├── Layout.tsx        ← Header, navigation wrapper
│   ├── Navigation.tsx    ← Navigation menu
│   ├── TodoList.tsx      ← Displays list of todos
│   ├── CreateTodoDialog.tsx ← Form to create todos
│   └── ui/               ← Basic UI components
│       ├── button.tsx
│       ├── card.tsx
│       └── ...
│
├── pages/                ← Full page views
│   ├── UserDashboard.tsx
│   ├── ManagerDashboard.tsx
│   └── AdminDashboard.tsx
│
├── services/
│   └── api.ts            ← Talks to backend
│
└── lib/
    └── utils.ts          ← Helper functions
```

### How React Components Work

Think of components as LEGO blocks:

```typescript
// A simple component
function Greeting() {
  return <div>Hello, World!</div>
}

// A component with data (props)
function Greeting({ name }) {
  return <div>Hello, {name}!</div>
}

// A component with state (changes over time)
function Counter() {
  const [count, setCount] = useState(0);
  
  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>
        Increase
      </button>
    </div>
  );
}
```

### Key React Concepts:

**1. State** - Data that can change
```typescript
const [todos, setTodos] = useState([]);
// todos = current value
// setTodos = function to update it
```

**2. Props** - Data passed to components
```typescript
<TodoList todos={todos} onDelete={handleDelete} />
// TodoList receives todos and onDelete
```

**3. useEffect** - Run code when component loads
```typescript
useEffect(() => {
  fetchTodos(); // Runs when component first appears
}, []);
```

**4. Event Handlers** - Respond to user actions
```typescript
const handleClick = () => {
  console.log('Button clicked!');
}
```

---

## 4. Backend Explained {#backend}

### Backend File Structure

```
backend/src/
├── server.ts             ← Starts the server
│
├── config/
│   ├── database.ts       ← Database connection settings
│   └── keycloak.ts       ← Keycloak settings
│
├── middleware/
│   ├── auth.ts           ← Check if user is logged in
│   └── rbac.ts           ← Check user permissions
│
├── models/
│   └── todo.ts           ← Database operations for todos
│
├── routes/
│   ├── todos.ts          ← Handle /api/todos requests
│   └── users.ts          ← Handle /api/users requests
│
└── utils/
    └── db.ts             ← Database connection helper
```

### How Express (Backend) Works

Express handles HTTP requests:

```typescript
// Define what happens at different URLs
app.get('/api/todos', (req, res) => {
  // GET request to /api/todos
  res.json({ todos: [] });
});

app.post('/api/todos', (req, res) => {
  // POST request to /api/todos
  const newTodo = req.body;
  res.json({ created: true });
});
```

### Middleware - The Gatekeepers

Middleware runs BEFORE your route handler:

```typescript
// Request flow:
Request → Middleware 1 → Middleware 2 → Route Handler → Response

// Example:
app.use(authenticate);  // Check login
app.use(authorize);     // Check permissions
app.get('/api/todos', getTodos); // Finally handle request
```

### Database Operations

```typescript
// SQL is the language databases understand
const result = await query(
  'SELECT * FROM todos WHERE user_id = $1',
  [userId]
);

// $1 is a placeholder (prevents SQL injection)
// [userId] provides the actual value
```

---

## 5. Database Explained {#database}

### Tables - Like Excel Sheets

Your database has tables with rows and columns:

```
TODOS TABLE
┌────┬──────────┬───────────────┬───────────┬─────────┐
│ id │  title   │  description  │ completed │ user_id │
├────┼──────────┼───────────────┼───────────┼─────────┤
│ 1  │ Buy milk │ From store    │ false     │ user123 │
│ 2  │ Call mom │ Birthday      │ true      │ user123 │
│ 3  │ Fix bug  │ Issue #42     │ false     │ user456 │
└────┴──────────┴───────────────┴───────────┴─────────┘
```

### SQL Operations (CRUD)

**Create** - Add new data
```sql
INSERT INTO todos (title, user_id) 
VALUES ('Buy milk', 'user123');
```

**Read** - Get data
```sql
SELECT * FROM todos WHERE user_id = 'user123';
```

**Update** - Change data
```sql
UPDATE todos 
SET completed = true 
WHERE id = 1;
```

**Delete** - Remove data
```sql
DELETE FROM todos WHERE id = 1;
```

---

## 6. Authentication Explained {#authentication}

### How Login Works

```
1. User enters email/password
   ↓
2. Keycloak verifies credentials
   ↓
3. Keycloak creates JWT token
   ↓
4. Frontend stores token
   ↓
5. Frontend sends token with every request
   ↓
6. Backend verifies token
   ↓
7. Backend knows who you are!
```

### JWT Token - Your Digital ID Card

A JWT token looks like:
```
eyJhbGci...xyz (long random string)
```

Inside it contains:
```json
{
  "sub": "user-id-123",
  "email": "user@todo.com",
  "roles": ["user"],
  "exp": 1766332508
}
```

---

## 7. Adding a New Feature - Step by Step {#new-feature}

### PRACTICAL EXAMPLE: Add "Priority" to Todos

Let's add a priority field (Low, Medium, High) to todos.

---

### Step 1: Update Database Schema

**File:** Create `backend/migrations/add_priority.sql`

```sql
-- Add priority column to todos table
ALTER TABLE todos 
ADD COLUMN priority VARCHAR(10) DEFAULT 'medium';

-- Update existing todos
UPDATE todos SET priority = 'medium' WHERE priority IS NULL;
```

**Run the migration:**
```bash
docker exec -it todo-postgres psql -U todouser -d tododb -f /path/to/add_priority.sql
```

Or manually:
```bash
docker exec -it todo-postgres psql -U todouser -d tododb
```
Then paste the SQL and press Enter.

---

### Step 2: Update Backend Model

**File:** `backend/src/models/todo.ts`

**Find the Todo interface and add priority:**
```typescript
export interface Todo {
  id: number;
  title: string;
  description?: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high'; // ADD THIS LINE
  user_id: string;
  created_by: string;
  created_at: Date;
  updated_at: Date;
}
```

**Update the create function:**
```typescript
async create(todo: Omit<Todo, 'id' | 'created_at' | 'updated_at'>): Promise<Todo> {
  const result = await query(
    // ADD priority to INSERT
    'INSERT INTO todos (title, description, completed, priority, user_id, created_by) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
    [todo.title, todo.description, todo.completed, todo.priority, todo.user_id, todo.created_by]
  );
  return result.rows[0];
}
```

**Update the update function:**
```typescript
async update(id: number, userId: string, userRoles: string[], updates: Partial<Todo>): Promise<Todo | null> {
  const fields = [];
  const values = [];
  let paramCount = 1;

  if (updates.title !== undefined) {
    fields.push(`title = $${paramCount++}`);
    values.push(updates.title);
  }
  if (updates.description !== undefined) {
    fields.push(`description = $${paramCount++}`);
    values.push(updates.description);
  }
  if (updates.completed !== undefined) {
    fields.push(`completed = $${paramCount++}`);
    values.push(updates.completed);
  }
  // ADD THIS:
  if (updates.priority !== undefined) {
    fields.push(`priority = $${paramCount++}`);
    values.push(updates.priority);
  }

  if (fields.length === 0) return null;

  values.push(id);
  let whereClause = `id = $${paramCount++}`;
  
  if (!userRoles.includes('admin')) {
    values.push(userId);
    whereClause += ` AND user_id = $${paramCount++}`;
  }

  const result = await query(
    `UPDATE todos SET ${fields.join(', ')} WHERE ${whereClause} RETURNING *`,
    values
  );
  return result.rows[0] || null;
}
```

---

### Step 3: Update Backend Routes

**File:** `backend/src/routes/todos.ts`

**Update the create route to accept priority:**
```typescript
// Create todo
router.post('/', async (req: AuthenticatedRequest, res) => {
  try {
    const { title, description, priority } = req.body; // ADD priority
    
    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    // Validate priority
    if (priority && !['low', 'medium', 'high'].includes(priority)) {
      return res.status(400).json({ error: 'Priority must be low, medium, or high' });
    }

    const todo = await TodoModel.create({
      title,
      description: description || '',
      completed: false,
      priority: priority || 'medium', // ADD THIS
      user_id: req.user!.id,
      created_by: req.user!.email
    });

    res.status(201).json(todo);
  } catch (error) {
    console.error('Error creating todo:', error);
    res.status(500).json({ error: 'Failed to create todo' });
  }
});
```

**Update the update route:**
```typescript
// Update todo
router.patch('/:id', async (req: AuthenticatedRequest, res) => {
  try {
    const { title, description, completed, priority } = req.body; // ADD priority
    
    // Validate priority if provided
    if (priority && !['low', 'medium', 'high'].includes(priority)) {
      return res.status(400).json({ error: 'Priority must be low, medium, or high' });
    }
    
    const todo = await TodoModel.update(
      parseInt(req.params.id),
      req.user!.id,
      req.user!.roles,
      { title, description, completed, priority } // ADD priority
    );

    if (!todo) {
      return res.status(404).json({ error: 'Todo not found' });
    }

    res.json(todo);
  } catch (error) {
    console.error('Error updating todo:', error);
    res.status(500).json({ error: 'Failed to update todo' });
  }
});
```

---

### Step 4: Update Frontend Types

**File:** `frontend/src/services/api.ts`

**Update the Todo interface:**
```typescript
export interface Todo {
  id: number;
  title: string;
  description?: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high'; // ADD THIS
  user_id: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}
```

---

### Step 5: Update Create Todo Dialog

**File:** `frontend/src/components/CreateTodoDialog.tsx`

**Add priority to the form:**
```typescript
import { useState } from 'react';
import { Button } from './ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Plus } from 'lucide-react';

interface CreateTodoDialogProps {
  onCreateTodo: (title: string, description: string, priority: 'low' | 'medium' | 'high') => void;
}

export default function CreateTodoDialog({ onCreateTodo }: CreateTodoDialogProps) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium'); // ADD THIS

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim()) {
      onCreateTodo(title, description, priority); // PASS PRIORITY
      setTitle('');
      setDescription('');
      setPriority('medium'); // RESET
      setOpen(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Create Todo
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Create New Todo</DialogTitle>
            <DialogDescription>
              Add a new task to your todo list.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter todo title"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter description (optional)"
              />
            </div>
            {/* ADD THIS PRIORITY SELECTOR */}
            <div className="grid gap-2">
              <Label htmlFor="priority">Priority</Label>
              <select
                id="priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high')}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button type="submit">Create Todo</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
```

---

### Step 6: Update Dashboard to Pass Priority

**File:** `frontend/src/pages/UserDashboard.tsx`

**Update handleCreateTodo:**
```typescript
const handleCreateTodo = async (title: string, description: string, priority: 'low' | 'medium' | 'high') => {
  try {
    await todoApi.create({ title, description, priority }); // PASS PRIORITY
    await Promise.all([fetchTodos(), fetchStats()]);
  } catch (error) {
    console.error('Failed to create todo:', error);
  }
};
```

---

### Step 7: Display Priority in Todo List

**File:** `frontend/src/components/TodoList.tsx`

**Add priority badge:**
```typescript
import { useState } from 'react';
import { Todo } from '../services/api';
import { Button } from './ui/button';
import { Card, CardContent } from './ui/card';
import { Badge } from './ui/badge';
import { Trash2, Check } from 'lucide-react';
import { cn } from '../lib/utils';

interface TodoListProps {
  todos: Todo[];
  onToggle: (id: number, completed: boolean) => void;
  onDelete: (id: number) => void;
}

// ADD PRIORITY COLOR HELPER
const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'high': return 'bg-red-500 text-white';
    case 'medium': return 'bg-yellow-500 text-white';
    case 'low': return 'bg-green-500 text-white';
    default: return 'bg-gray-500 text-white';
  }
};

export default function TodoList({ todos, onToggle, onDelete }: TodoListProps) {
  if (todos.length === 0) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-gray-500">
          No todos yet. Create your first one!
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {todos.map((todo) => (
        <Card
          key={todo.id}
          className={cn(
            'transition-all hover:shadow-md',
            todo.completed && 'opacity-75 bg-gray-50'
          )}
        >
          <CardContent className="p-4">
            <div className="flex items-start gap-4">
              <button
                onClick={() => onToggle(todo.id, !todo.completed)}
                className={cn(
                  'mt-1 h-5 w-5 rounded border-2 flex items-center justify-center transition-colors',
                  todo.completed
                    ? 'bg-green-500 border-green-500'
                    : 'border-gray-300 hover:border-green-500'
                )}
              >
                {todo.completed && <Check className="h-3 w-3 text-white" />}
              </button>
              
              <div className="flex-1">
                <h3
                  className={cn(
                    'font-medium',
                    todo.completed && 'line-through text-gray-500'
                  )}
                >
                  {todo.title}
                </h3>
                {todo.description && (
                  <p className="text-sm text-gray-600 mt-1">{todo.description}</p>
                )}
                <div className="flex items-center gap-2 mt-2">
                  {/* ADD PRIORITY BADGE */}
                  <Badge className={getPriorityColor(todo.priority)}>
                    {todo.priority.toUpperCase()}
                  </Badge>
                  <Badge variant={todo.completed ? 'secondary' : 'default'}>
                    {todo.completed ? 'Completed' : 'Pending'}
                  </Badge>
                  <span className="text-xs text-gray-500">
                    by {todo.created_by}
                  </span>
                </div>
              </div>

              <Button
                variant="ghost"
                size="icon"
                onClick={() => onDelete(todo.id)}
                className="text-red-500 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
```

---

### Step 8: Test Your Feature!

**1. Rebuild backend:**
```bash
docker-compose restart backend
```

**2. Clear frontend cache:**
```bash
cd frontend
rm -rf node_modules/.vite
npm run dev
```

**3. Test the feature:**
- Go to http://localhost:5173
- Click "Create Todo"
- You should see a Priority dropdown!
- Create a todo with High priority
- It should show a red "HIGH" badge

---

## Summary - What You Learned

1. **System Architecture** - How frontend, backend, database, and auth work together
2. **Data Flow** - How a request travels through the system
3. **File Structure** - Where to find and modify code
4. **Adding Features** - Step-by-step process:
   - Update database schema
   - Update backend model
   - Update backend routes
   - Update frontend types
   - Update frontend UI
   - Test!

---

## Next Steps - More Features to Try

Now that you understand the system, try adding:

1. **Due Dates** - Add a date field to todos
2. **Categories** - Add tags/categories to organize todos
3. **Comments** - Let users comment on todos
4. **Attachments** - Upload files to todos
5. **Search** - Search todos by title
6. **Filters** - Filter by priority, status, date

Each follows the same pattern we just practiced!
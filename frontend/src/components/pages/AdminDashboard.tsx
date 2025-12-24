import { useState, useEffect } from 'react';
import { todoApi, Todo, TodoStats } from '@/services/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import TodoList from '@/components/TodoList';
import CreateTodoDialog from '@/components/CreateTodoDialog';
import { Shield, Database, BarChart3, Settings } from 'lucide-react';

export default function AdminDashboard() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [stats, setStats] = useState<TodoStats | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [todosRes, statsRes] = await Promise.all([
        todoApi.getAll(),
        todoApi.getStats(),
      ]);
      setTodos(todosRes.data);
      setStats(statsRes.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateTodo = async (title: string, description: string) => {
    try {
      await todoApi.create({ title, description });
      await fetchData();
    } catch (error) {
      console.error('Failed to create todo:', error);
    }
  };

  const handleToggleTodo = async (id: number, completed: boolean) => {
    try {
      await todoApi.update(id, { completed });
      await fetchData();
    } catch (error) {
      console.error('Failed to update todo:', error);
    }
  };

  const handleDeleteTodo = async (id: number) => {
    try {
      await todoApi.delete(id);
      await fetchData();
    } catch (error) {
      console.error('Failed to delete todo:', error);
    }
  };

  // Group todos by user
  const todosByUser = todos.reduce((acc, todo) => {
    if (!acc[todo.created_by]) {
      acc[todo.created_by] = [];
    }
    acc[todo.created_by].push(todo);
    return acc;
  }, {} as Record<string, Todo[]>);

  if (loading) {
    return <div className="text-center py-10">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Admin Dashboard</h2>
          <p className="text-gray-600 mt-1">System-wide management and analytics</p>
          <Badge variant="destructive" className="mt-2">
            <Shield className="h-3 w-3 mr-1" />
            Administrator Access
          </Badge>
        </div>
        <CreateTodoDialog onCreateTodo={handleCreateTodo} />
      </div>

      {stats && (
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total System Tasks</CardTitle>
              <Database className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.total}</div>
              <p className="text-xs text-muted-foreground">All tasks in system</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0}%
              </div>
              <p className="text-xs text-muted-foreground">System-wide efficiency</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Users</CardTitle>
              <Settings className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{Object.keys(todosByUser).length}</div>
              <p className="text-xs text-muted-foreground">Users with tasks</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Tasks</CardTitle>
              <Database className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{stats.pending}</div>
              <p className="text-xs text-muted-foreground">Requires attention</p>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>All System Tasks</CardTitle>
          <CardDescription>
            Complete access to all todos across the system (Admin Only)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TodoList
            todos={todos}
            onToggle={handleToggleTodo}
            onDelete={handleDeleteTodo}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>User Activity Breakdown</CardTitle>
          <CardDescription>Tasks organized by user</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Object.entries(todosByUser).map(([user, userTodos]) => (
              <div key={user} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium">{user}</p>
                  <p className="text-sm text-gray-600">
                    {userTodos.length} tasks ({userTodos.filter(t => t.completed).length} completed)
                  </p>
                </div>
                <Badge variant="outline">
                  {Math.round((userTodos.filter(t => t.completed).length / userTodos.length) * 100)}% done
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
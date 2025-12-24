import { useState } from 'react';
import { Todo } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trash2, Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TodoListProps {
  todos: Todo[];
  onToggle: (id: number, completed: boolean) => void;
  onDelete: (id: number) => void;
}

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
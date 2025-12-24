import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus } from 'lucide-react';


// Props for the CreateTodoDialog component. It is a function that takes a title and description to create a new todo item. A sort of template for the dialog component.
interface CreateTodoDialogProps {
  onCreateTodo: (title: string, description: string) => void;
}

// CreateTodoDialog component allows users to create a new todo item via a dialog interface.
export default function CreateTodoDialog({ onCreateTodo }: CreateTodoDialogProps) {
  // State to manage dialog visibility and form inputs.
  //it basicly opens and closes the dialog box and sets the title and description of the todo item.
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');


  // Handle form submission to create a new todo item.
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Only create todo if title is not empty. "you can add "&& description.trim()" if you want to make description mandatory as well." 
    if (title.trim()) {

      // Call the onCreateTodo prop function with title and description.
      onCreateTodo(title, description);
      setTitle('');
      setDescription('');
      setOpen(false);
    }
  };

  return (

    
    <Dialog open={open} onOpenChange={setOpen}>

    {/* Trigger button to open the dialog.*/}
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Create Todo
        </Button>
      </DialogTrigger>

      {/* Dialog content containing the form.*/}
      <DialogContent className="sm:max-w-[425px]">

        {/* The actual form for creating a new todo item.*/}
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Create New Todo</DialogTitle>
            <DialogDescription>
              Add a new task to your todo list.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
             
             {/* Label for the title input field or input field header */}
              <Label htmlFor="title">Title *</Label>

              {/* Input field for the todo title */}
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
              
              {/* Input field for the todo description */}
              <Input
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter description (optional)"
              />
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
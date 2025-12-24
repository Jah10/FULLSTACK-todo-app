import express from 'express';
import { authenticate, AuthenticatedRequest } from '../middleware/auth';
import { authorize } from '../middleware/rbac';
import { TodoModel } from '../models/todo';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Get all todos
router.get('/', async (req: AuthenticatedRequest, res) => {
  try {
    const todos = await TodoModel.findAll(req.user!.id, req.user!.roles);
    res.json(todos);
  } catch (error) {
    console.error('Error fetching todos:', error);
    res.status(500).json({ error: 'Failed to fetch todos' });
  }
});

// Get todo statistics
router.get('/stats', async (req: AuthenticatedRequest, res) => {
  try {
    const stats = await TodoModel.getStats(req.user!.id, req.user!.roles);
    res.json(stats);
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

// Get single todo
router.get('/:id', async (req: AuthenticatedRequest, res) => {
  try {
    const todo = await TodoModel.findById(
      parseInt(req.params.id),
      req.user!.id,
      req.user!.roles
    );
    
    if (!todo) {
      return res.status(404).json({ error: 'Todo not found' });
    }
    
    res.json(todo);
  } catch (error) {
    console.error('Error fetching todo:', error);
    res.status(500).json({ error: 'Failed to fetch todo' });
  }
});

// Create todo
router.post('/', async (req: AuthenticatedRequest, res) => {
  try {
    const { title, description } = req.body;
    
    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }

    const todo = await TodoModel.create({
      title,
      description: description || '',
      completed: false,
      user_id: req.user!.id,
      created_by: req.user!.email
    });

    res.status(201).json(todo);
  } catch (error) {
    console.error('Error creating todo:', error);
    res.status(500).json({ error: 'Failed to create todo' });
  }
});

// Update todo
router.patch('/:id', async (req: AuthenticatedRequest, res) => {
  try {
    const { title, description, completed } = req.body;
    
    const todo = await TodoModel.update(
      parseInt(req.params.id),
      req.user!.id,
      req.user!.roles,
      { title, description, completed }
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

// Delete todo
router.delete('/:id', async (req: AuthenticatedRequest, res) => {
  try {
    const deleted = await TodoModel.delete(
      parseInt(req.params.id),
      req.user!.id,
      req.user!.roles
    );

    if (!deleted) {
      return res.status(404).json({ error: 'Todo not found' });
    }

    res.status(204).send();
  } catch (error) {
    console.error('Error deleting todo:', error);
    res.status(500).json({ error: 'Failed to delete todo' });
  }
});

// Admin only: Delete all completed todos
router.delete('/admin/completed', authorize(['admin']), async (req: AuthenticatedRequest, res) => {
  try {
    await TodoModel.delete(0, req.user!.id, req.user!.roles);
    res.json({ message: 'All completed todos deleted' });
  } catch (error) {
    console.error('Error deleting completed todos:', error);
    res.status(500).json({ error: 'Failed to delete completed todos' });
  }
});

export default router;
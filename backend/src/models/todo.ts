import { query } from '../utils/db';

export interface Todo {
  id: number;
  title: string;
  description?: string;
  completed: boolean;
  user_id: string;
  created_by: string;
  created_at: Date;
  updated_at: Date;
}

export const TodoModel = {
  async create(todo: Omit<Todo, 'id' | 'created_at' | 'updated_at'>): Promise<Todo> {
    const result = await query(
      'INSERT INTO todos (title, description, completed, user_id, created_by) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [todo.title, todo.description, todo.completed, todo.user_id, todo.created_by]
    );
    return result.rows[0];
  },

  async findAll(userId: string, userRoles: string[]): Promise<Todo[]> {
    // Admins can see all todos, others see only their own
    if (userRoles.includes('admin')) {
      const result = await query('SELECT * FROM todos ORDER BY created_at DESC');
      return result.rows;
    }
    const result = await query(
      'SELECT * FROM todos WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    );
    return result.rows;
  },

  async findById(id: number, userId: string, userRoles: string[]): Promise<Todo | null> {
    let result;
    if (userRoles.includes('admin')) {
      result = await query('SELECT * FROM todos WHERE id = $1', [id]);
    } else {
      result = await query('SELECT * FROM todos WHERE id = $1 AND user_id = $2', [id, userId]);
    }
    return result.rows[0] || null;
  },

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
  },

  async delete(id: number, userId: string, userRoles: string[]): Promise<boolean> {
    let result;
    if (userRoles.includes('admin')) {
      result = await query('DELETE FROM todos WHERE id = $1', [id]);
    } else {
      result = await query('DELETE FROM todos WHERE id = $1 AND user_id = $2', [id, userId]);
    }
    return result.rowCount! > 0;
  },

  async getStats(userId: string, userRoles: string[]) {
    let totalQuery, completedQuery;
    
    if (userRoles.includes('admin')) {
      totalQuery = await query('SELECT COUNT(*) as total FROM todos');
      completedQuery = await query('SELECT COUNT(*) as completed FROM todos WHERE completed = true');
    } else {
      totalQuery = await query('SELECT COUNT(*) as total FROM todos WHERE user_id = $1', [userId]);
      completedQuery = await query('SELECT COUNT(*) as completed FROM todos WHERE user_id = $1 AND completed = true', [userId]);
    }

    return {
      total: parseInt(totalQuery.rows[0].total),
      completed: parseInt(completedQuery.rows[0].completed),
      pending: parseInt(totalQuery.rows[0].total) - parseInt(completedQuery.rows[0].completed)
    };
  }
};
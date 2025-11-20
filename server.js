const express = require('express');
const bodyParser = require('body-parser');
const mysql = require('mysql2/promise');

const app = express();
const PORT = 8080;


app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

const dbConfig = {
  host: process.env.DB_HOST || 'mysql',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'password',
  database: process.env.DB_NAME || 'todo_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

let pool;

async function initializeDatabase() {
  try {
    const connection = await mysql.createConnection({
      host: dbConfig.host,
      user: dbConfig.user,
      password: dbConfig.password
    });

    await connection.query(`CREATE DATABASE IF NOT EXISTS ${dbConfig.database}`);
    await connection.end();

    pool = mysql.createPool({
      ...dbConfig,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS todos (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        completed BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `;

    await pool.query(createTableQuery);
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
    // Retry after 5 seconds
    setTimeout(initializeDatabase, 5000);
  }
}

initializeDatabase();

function validateTodoInput(req, res, next) {
  const { title } = req.body;
  
  if (!title || typeof title !== 'string' || title.trim().length === 0) {
    return res.status(400).json({
      error: 'Invalid input',
      message: 'Title is required and must be a non-empty string'
    });
  }
  
  next();
}

function validateId(req, res, next) {
  const { id } = req.params;
  
  if (!id || isNaN(parseInt(id))) {
    return res.status(400).json({
      error: 'Invalid input',
      message: 'ID must be a valid number'
    });
  }
  
  next();
}

app.post('/api/todos', validateTodoInput, async (req, res) => {
  try {
    const { title, description, completed } = req.body;
    
    const query = 'INSERT INTO todos (title, description, completed) VALUES (?, ?, ?)';
    const [result] = await pool.query(query, [
      title.trim(),
      description || null,
      completed === true || completed === 'true' || completed === 1
    ]);
    
    const [todo] = await pool.query('SELECT * FROM todos WHERE id = ?', [result.insertId]);
    
    res.status(201).json({
      message: 'To-do item created successfully',
      data: todo[0]
    });
  } catch (error) {
    console.error('Error creating todo:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to create to-do item'
    });
  }
});

app.get('/api/todos', async (req, res) => {
  try {
    const [todos] = await pool.query('SELECT * FROM todos ORDER BY created_at DESC');
    
    res.status(200).json({
      message: 'To-do items retrieved successfully',
      data: todos,
      count: todos.length
    });
  } catch (error) {
    console.error('Error fetching todos:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to retrieve to-do items'
    });
  }
});

app.get('/api/todos/:id', validateId, async (req, res) => {
  try {
    const { id } = req.params;
    
    const [todos] = await pool.query('SELECT * FROM todos WHERE id = ?', [id]);
    
    if (todos.length === 0) {
      return res.status(404).json({
        error: 'Not found',
        message: 'To-do item not found'
      });
    }
    
    res.status(200).json({
      message: 'To-do item retrieved successfully',
      data: todos[0]
    });
  } catch (error) {
    console.error('Error fetching todo:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to retrieve to-do item'
    });
  }
});

app.put('/api/todos/:id', validateId, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, completed } = req.body;
    
    const [existingTodos] = await pool.query('SELECT * FROM todos WHERE id = ?', [id]);
    
    if (existingTodos.length === 0) {
      return res.status(404).json({
        error: 'Not found',
        message: 'To-do item not found'
      });
    }
    
    const updates = [];
    const values = [];
    
    if (title !== undefined) {
      if (typeof title !== 'string' || title.trim().length === 0) {
        return res.status(400).json({
          error: 'Invalid input',
          message: 'Title must be a non-empty string'
        });
      }
      updates.push('title = ?');
      values.push(title.trim());
    }
    
    if (description !== undefined) {
      updates.push('description = ?');
      values.push(description || null);
    }
    
    if (completed !== undefined) {
      updates.push('completed = ?');
      values.push(completed === true || completed === 'true' || completed === 1);
    }
    
    if (updates.length === 0) {
      return res.status(400).json({
        error: 'Invalid input',
        message: 'At least one field (title, description, completed) must be provided for update'
      });
    }
    
    values.push(id);
    const query = `UPDATE todos SET ${updates.join(', ')} WHERE id = ?`;
    
    await pool.query(query, values);
    
    const [updatedTodo] = await pool.query('SELECT * FROM todos WHERE id = ?', [id]);
    
    res.status(200).json({
      message: 'To-do item updated successfully',
      data: updatedTodo[0]
    });
  } catch (error) {
    console.error('Error updating todo:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to update to-do item'
    });
  }
});

app.delete('/api/todos/:id', validateId, async (req, res) => {
  try {
    const { id } = req.params;
    
    const [existingTodos] = await pool.query('SELECT * FROM todos WHERE id = ?', [id]);
    
    if (existingTodos.length === 0) {
      return res.status(404).json({
        error: 'Not found',
        message: 'To-do item not found'
      });
    }
    
    await pool.query('DELETE FROM todos WHERE id = ?', [id]);
    
    res.status(200).json({
      message: 'To-do item deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting todo:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to delete to-do item'
    });
  }
});

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    message: 'Server is running'
  });
});

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: 'An unexpected error occurred'
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});


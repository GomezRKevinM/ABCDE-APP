const express = require('express');
const sqlite3 = require('sqlite3').verbose();



const app = express();
app.use(express.json());

const db = new sqlite3.Database('database.sqlite');

db.serialize(() => {
  // Crear tablas
  db.run(`PRAGMA foreign_keys = ON;`)
  db.run(`
    CREATE TABLE IF NOT EXISTS models(
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      modelo TEXT NOT NULL,
      api_key TEXT NOT NULL,
      UNIQUE (modelo, api_key)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS chat_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user TEXT,
      message TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS tasks_list(
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      descripcion TEXT,
      UNIQUE (nombre)
    )
  `);

  db.run(
    `INSERT OR IGNORE INTO tasks_list (nombre, descripcion) VALUES
    ('Proyecto ABCDE', 'Tareas que faltan por completar en el proyecto')`,
    (err) => {
      if (err) console.error('Error insertando tarea inicial:', err.message);
      else console.log('Registro inicial insertado o ya existía');
    }
  );

  db.run(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      priority TEXT,
      inicia DATETIME DEFAULT CURRENT_TIMESTAMP,
      finaliza DATETIME,
      estado TEXT DEFAULT 'pendiente',
      lista_id INTEGER NOT NULL,
      FOREIGN KEY (lista_id) REFERENCES tasks_list (id)
      ON DELETE CASCADE
      ON UPDATE CASCADE
    )
  `);

  // Crear índices
  db.run(`CREATE INDEX IF NOT EXISTS idx_tasks_title ON tasks (title)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks (priority)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_tasks_finaliza ON tasks (finaliza)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_tasks_estado ON tasks (estado)`);

  // Iniciar servidor solo cuando la DB esté lista
  app.listen(3001, () => {
    console.log('API escuchando en http://localhost:3001');
  });
});

// ============= tareas ================

// Endpoint para obtener todas las listas
app.get('/api/tasks_list', (req, res) => {
  db.all('SELECT * FROM tasks_list', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Endpoint para obtener todas las tareas
app.get('/api/tasks', (req, res) => {
  db.all('SELECT * FROM tasks', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Enpoint para obtener todas las tareas segun su estado
app.get('/api/tasks/estado/:estado', (req, res) => {
  const { estado } = req.params;
  db.all('SELECT * FROM tasks WHERE estado = ?', [estado], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});



// Endpoint para agregar una tarea
app.post('/api/tasks/add', (req, res) => {
  const { title, description, lista_id } = req.body;
  db.run(
    'INSERT INTO tasks (title, description, lista_id) VALUES (?, ?, ?)',
    [title, description, lista_id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Tarea agregada', id: this.lastID });
    }
  );
});

// Endpoint para agregar una lista
app.post('/api/tasks_list/add', (req, res) => {
  const { nombre, descripcion } = req.body;
  db.run(
    'INSERT INTO tasks_list (nombre, descripcion) VALUES (?, ?)',
    [nombre, descripcion],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Lista agregada', id: this.lastID });
    }
  );
});

// Endpoint para actualizar una tarea
app.patch('/api/tasks/update/:id', (req, res) => {
  const { id } = req.params;
  const fields = req.body;
  const keys = Object.keys(fields);

  if (keys.length === 0) {
    return res.status(400).json({ error: 'No hay campos para actualizar' });
  }

  const setClause = keys.map(key => `${key} = ?`).join(', ');
  const values = keys.map(key => fields[key]);
  values.push(id);

  db.run(
    `UPDATE tasks SET ${setClause} WHERE id = ?`,
    values,
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) {
        return res.status(404).json({ error: 'No se pudo actualizar porque la tarea no existe' });
      }
      res.json({ message: 'Tarea actualizada exitosamente' });
    }
  );
});

app.get('/api/tasks_today/', (req, res) => {
  db.all('SELECT * FROM tasks WHERE DATE(finaliza) = DATE("now")', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Endpoint para actualizar varias tareas
app.patch('/api/tasks/update', (req, res) => {
  const tasks = req.body;
  if (!Array.isArray(tasks) || tasks.length === 0) {
    return res.status(400).json({ error: 'Se requiere un arreglo de tareas para actualizar' });
  }

  const updates = tasks.map(task => {
    const { id, ...fields } = task;
    const keys = Object.keys(fields);
    if (keys.length === 0) {
      return Promise.resolve();
    }

    const setClause = keys.map(key => `${key} = ?`).join(', ');
    const values = keys.map(key => fields[key]);
    values.push(id);

    return new Promise((resolve, reject) => {
      db.run(
        `UPDATE tasks SET ${setClause} WHERE id = ?`,
        values,
        function (err) {
          if (err) return reject(err);
          if (this.changes === 0) {
            return reject(new Error('No se pudo actualizar porque la tarea no existe'));
          }
          resolve();
        }
      );
    });
  });

  Promise.all(updates)
    .then(() => res.json({ message: 'Tareas actualizadas exitosamente' }))
    .catch(err => res.status(500).json({ error: err.message }));
});

// Endpoint para agregar varias tareas
app.post('/api/tasks/add_list', (req, res) => {
  const tasks = req.body;
  if (!Array.isArray(tasks) || tasks.length === 0) {
    return res.status(400).json({ error: 'Se requiere un arreglo de tareas para agregar' });
  }

  const placeholders = tasks.map(() => '(?, ?, ?)').join(', ');
  const values = tasks.flatMap(task => [task.title, task.description, task.lista_id]);

  db.run(
    `INSERT INTO tasks (title, description, lista_id) VALUES ${placeholders}`,
    values,
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: 'Tareas agregadas', ids: this.lastID });
    }
  );
});

// Endpoint para actualizar una lista
app.patch('/api/tasks_list/update/:id', (req, res) => {
  const { id } = req.params;
  const fields = req.body;
  const keys = Object.keys(fields);

  if (keys.length === 0) {
    return res.status(400).json({ error: 'No hay campos para actualizar' });
  }

  const setClause = keys.map(key => `${key} = ?`).join(', ');
  const values = keys.map(key => fields[key]);
  values.push(id);

  db.run(
    `UPDATE tasks_list SET ${setClause} WHERE id = ?`,
    values,
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) {
        return res.status(404).json({ error: 'No se pudo actualizar porque la lista no existe' });
      }
      res.json({ message: 'Lista actualizada exitosamente' });
    }
  );
});

// Endpoint para eliminar una tarea
app.delete('/api/tasks/delete/:id', (req, res) => {
  const { id } = req.params;
  db.run(
    'DELETE FROM tasks WHERE id = ?',
    [id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) {
        return res.status(404).json({ error: 'No se pudo eliminar porque la tarea no existe' });
      }
      res.json({ message: 'Tarea eliminada exitosamente' });
    }
  );
});

// Endpoint para eliminar una lista
app.delete('/api/tasks_list/delete/:id', (req, res) => {
  const { id } = req.params;
  db.run(
    'DELETE FROM tasks_list WHERE id = ?',
    [id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) {
        return res.status(404).json({ error: 'No se pudo eliminar porque la lista no existe' });
      }
      res.json({ message: 'Lista eliminada exitosamente' });
    }
  );
});

// Endpoint para buscar una tarea
app.get('/api/tasks/search', (req, res) => { ///api/tasks/search?q=palabra
  const { q } = req.query;
  db.all(
    'SELECT * FROM tasks WHERE title LIKE ? OR description LIKE ?',
    [`%${q}%`, `%${q}%`],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      if (rows.length === 0) {
        return res.status(404).json({ error: 'No se encontraron tareas para la búsqueda: ' + q });
      }
      res.json(rows);
    }
  );
});

// Endpoint para buscar una lista
app.get('/api/tasks_list/search', (req, res) => { ///api/tasks_list/search?q=palabra
  const { q } = req.query;
  db.all(
    'SELECT * FROM tasks_list WHERE nombre LIKE ? OR descripcion LIKE ?',
    [`%${q}%`, `%${q}%`],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      if (rows.length === 0) {
        return res.status(404).json({ error: 'No se encontraron listas para la búsqueda: ' + q });
      }
      res.json(rows);
    }
  );
});

// Endpoint para obtener tareas por lista
app.get('/api/tasks/list/:lista_id', (req, res) => {
  const { lista_id } = req.params;
  db.all(
    'SELECT * FROM tasks WHERE lista_id = ?',
    [lista_id],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

// Endpoint para obtener tarea por ID
app.get('/api/tasks/:id', (req, res) => {
  const { id } = req.params;
  db.get(
    'SELECT * FROM tasks WHERE id = ?',
    [id],
    (err, row) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!row) return res.status(404).json({ error: `Tarea #${id} no existe` });
      res.json(row);
    }
  );
});

// Endpoint para obtener lista por ID junto con sus tareas
app.get('/api/tasks_list/:id', (req, res) => {
  const { id } = req.params;
  db.get(
    'SELECT * FROM tasks_list WHERE id = ?',
    [id],
    (err, row) => {
      if (err) return res.status(500).json({ error: err.message });
      db.get("SELECT * FROM tasks WHERE lista_id = ?", [id], (err, tasks) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!row) return res.status(404).json({ error: `Lista #${id} no existe` });
        res.json({ lista: row, tareas: tasks || [] });
      });
    }
  );
});

// endpoint para obtener numero de tareas de una lista y su estado

app.get('/api/tasks/list/:lista_id/count', (req, res) => {
  const { lista_id } = req.params;
  db.get(
    'SELECT COUNT(*) as total, SUM(CASE WHEN estado = "completada" THEN 1 ELSE 0 END) as completadas FROM tasks WHERE lista_id = ?',
    [lista_id],
    (err, row) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(row);
    }
  );
});


app.get('/sql/:query', (req, res) => {
  const { query } = req.params;
  db.all(query, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.get('/notifications/today',(req,res) =>{
  const tasks = db.all('SELECT * FROM tasks WHERE DATE(finaliza) = DATE("now")', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });

  if(tasks.length > 0){
    tasks.forEach(task => {
      window.electronAPI.sendNotification({
        title: 'Tarea pendiente',
        body: `Tienes una tarea pendiente: ${task.title}`
      });
    });
  }else{
    window.electronAPI.sendNotification({
                title: 'Sin tareas pendientes',
                body: 'Al parecer hoy no tienes tareas pendientes !'
            })
  }

  console.log("Tareas del día:", tasks.length);
})

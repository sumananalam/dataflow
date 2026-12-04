import express from 'express';
import { createServer as createViteServer } from 'vite';
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const app = express();
app.use(express.json());

// Initialize SQLite database for data_collection
const dbPath = path.resolve(process.cwd(), 'data_collection.db');
const db = new Database(dbPath);

// Create table if not exists
db.exec(`
  CREATE TABLE IF NOT EXISTS people (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    age INTEGER NOT NULL,
    sex TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Seed some initial demo records if table is empty
const countStmt = db.prepare('SELECT COUNT(*) as count FROM people');
const { count } = countStmt.get() as { count: number };
if (count === 0) {
  const insert = db.prepare('INSERT INTO people (name, age, sex, email, phone) VALUES (?, ?, ?, ?, ?)');
  insert.run('Alice Smith', 28, 'Female', 'alice.smith@example.com', '9876543210');
  insert.run('Bob Johnson', 34, 'Male', 'bob.johnson@example.com', '9123456789');
  insert.run('Carol Williams', 22, 'Other', 'carol.w@example.com', '9988776655');
}

// REST API Endpoints (mirroring Spring Boot REST Controller)

// POST /api/people - Save a new record
app.post('/api/people', (req, res) => {
  try {
    const { name, age, sex, email, phone } = req.body;

    // Server-side validation
    if (!name || typeof name !== 'string' || name.trim() === '') {
      return res.status(400).json({ error: 'Name is required and must be valid.' });
    }
    const parsedAge = Number(age);
    if (isNaN(parsedAge) || parsedAge <= 0 || parsedAge > 150) {
      return res.status(400).json({ error: 'Age must be a valid number between 1 and 150.' });
    }
    if (!['Male', 'Female', 'Other'].includes(sex)) {
      return res.status(400).json({ error: 'Sex must be Male, Female, or Other.' });
    }
    if (!email || !email.includes('@') || !email.includes('.')) {
      return res.status(400).json({ error: 'A valid email address is required.' });
    }
    const cleanPhone = String(phone || '').replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      return res.status(400).json({ error: 'Phone number must be exactly 10 digits.' });
    }

    const stmt = db.prepare('INSERT INTO people (name, age, sex, email, phone) VALUES (?, ?, ?, ?, ?)');
    const result = stmt.run(name.trim(), parsedAge, sex, email.trim(), cleanPhone);

    const newPerson = db.prepare('SELECT * FROM people WHERE id = ?').get(result.lastInsertRowid);
    return res.status(201).json(newPerson);
  } catch (err: any) {
    console.error('Error saving person:', err);
    return res.status(500).json({ error: err.message || 'Internal Server Error' });
  }
});

// GET /api/people - Retrieve all records
app.get('/api/people', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM people ORDER BY id DESC');
    const people = stmt.all();
    return res.json(people);
  } catch (err: any) {
    console.error('Error fetching people:', err);
    return res.status(500).json({ error: err.message || 'Internal Server Error' });
  }
});

// GET /api/people/{id} - Retrieve record by id
app.get('/api/people/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const stmt = db.prepare('SELECT * FROM people WHERE id = ?');
    const person = stmt.get(id);
    if (!person) {
      return res.status(404).json({ error: `Person with ID ${id} not found.` });
    }
    return res.json(person);
  } catch (err: any) {
    console.error('Error fetching person by ID:', err);
    return res.status(500).json({ error: err.message || 'Internal Server Error' });
  }
});

// GET /api/people/export - Download all records as CSV (people.csv)
app.get('/api/people/export', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM people ORDER BY id ASC');
    const people = stmt.all() as any[];

    const headers = ['ID', 'Name', 'Age', 'Sex', 'Email', 'Phone', 'Created At'];
    const csvRows = [headers.join(',')];

    for (const p of people) {
      const row = [
        p.id,
        `"${String(p.name).replace(/"/g, '""')}"`,
        p.age,
        `"${String(p.sex).replace(/"/g, '""')}"`,
        `"${String(p.email).replace(/"/g, '""')}"`,
        `"${String(p.phone).replace(/"/g, '""')}"`,
        `"${String(p.created_at || '').replace(/"/g, '""')}"`
      ];
      csvRows.push(row.join(','));
    }

    const csvContent = csvRows.join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="people.csv"');
    return res.send(csvContent);
  } catch (err: any) {
    console.error('Error exporting CSV:', err);
    return res.status(500).json({ error: err.message || 'Internal Server Error' });
  }
});

async function startServer() {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });

  app.use(vite.middlewares);

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

startServer();

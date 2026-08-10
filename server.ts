import express from 'express';
import path from 'path';
import { open } from 'sqlite';
import sqlite3 from 'sqlite3';
import bcrypt from 'bcryptjs';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;
app.use(express.json());

let db: any;

async function initDB() {
  db = await open({
    filename: './database.sqlite',
    driver: sqlite3.Database
  });

  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT DEFAULT 'user'
    );
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT UNIQUE NOT NULL
    );
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER,
      name TEXT NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      stock INTEGER NOT NULL DEFAULT 0,
      image_url TEXT,
      FOREIGN KEY (category_id) REFERENCES categories (id)
    );
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      total_amount REAL NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      status TEXT DEFAULT 'Pending',
      FOREIGN KEY (user_id) REFERENCES users (id)
    );
    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER,
      product_id INTEGER,
      quantity INTEGER NOT NULL,
      price REAL NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders (id),
      FOREIGN KEY (product_id) REFERENCES products (id)
    );
  `);

  try {
    await db.exec(`ALTER TABLE orders ADD COLUMN status TEXT DEFAULT 'Pending'`);
  } catch (e) {
  }

  const adminExists = await db.get('SELECT * FROM users WHERE username = ?', ['admin']);
  if (!adminExists) {
    const hash = await bcrypt.hash('admin123', 10);
    await db.run('INSERT INTO users (username, password, role) VALUES (?, ?, ?)', ['admin', hash, 'admin']);
  }

  const catCount = await db.get('SELECT COUNT(*) as count FROM categories');
  if (catCount.count === 0) {
    const categories = ['Keyboards', 'Mice', 'Headsets', 'Mousepads', 'PC Parts'];
    for (const category of categories) {
      await db.run('INSERT INTO categories (name) VALUES (?)', [category]);
    }
    
    const kbId = (await db.get('SELECT id FROM categories WHERE name = ?', ['Keyboards'])).id;
    const mbId = (await db.get('SELECT id FROM categories WHERE name = ?', ['Mice'])).id;
    const hsId = (await db.get('SELECT id FROM categories WHERE name = ?', ['Headsets'])).id;
    const pcId = (await db.get('SELECT id FROM categories WHERE name = ?', ['PC Parts'])).id;

    const products = [
      { category_id: kbId, name: 'Pro Mechanical Keyboard RGB', price: 129.99, stock: 45, image_url: 'https://placehold.co/400x300/1e1e1e/00d8ff?text=Keyboard+RGB', description: 'Experience lightning-fast response times with optical-mechanical switches.\n\n![keyboard](https://placehold.co/800x400/1e1e1e/00d8ff?text=Keyboard+RGB+Switches)\n\n### Key Features\n- 1ms response time\n- Per-key RGB illumination\n- Aircraft-grade aluminum body' },
      { category_id: kbId, name: '60% Compact Keyboard', price: 89.99, stock: 12, image_url: 'https://placehold.co/400x300/1e1e1e/00d8ff?text=60%25+Keyboard', description: 'Space-saving design for maximal mouse movement area.' },
      { category_id: kbId, name: 'Tactile Switch Set (x70)', price: 34.99, stock: 4, image_url: 'https://placehold.co/400x300/1e1e1e/00d8ff?text=Switches', description: 'Premium tactile feedback for typists and precision gamers.' },
      { category_id: mbId, name: 'Ultralight Gaming Mouse', price: 79.99, stock: 30, image_url: 'https://placehold.co/400x300/1e1e1e/ff0055?text=Gaming+Mouse', description: 'Weighs only 59g. The ultimate precision tool.\n\n![mouse weight](https://placehold.co/800x400/1e1e1e/ff0055?text=59g+Ultralight)' },
      { category_id: mbId, name: 'Wireless MMO Mouse', price: 99.99, stock: 5, image_url: 'https://placehold.co/400x300/1e1e1e/ff0055?text=MMO+Mouse', description: '12 programmable side buttons for unmatched accessibility.' },
      { category_id: hsId, name: 'Esports Headset Pro', price: 149.99, stock: 20, image_url: 'https://placehold.co/400x300/1e1e1e/00ff88?text=Headset', description: 'Studio-quality audio with active noise cancellation.' },
      { category_id: pcId, name: 'RTX 4080 Super', price: 999.99, stock: 2, image_url: 'https://placehold.co/400x300/1e1e1e/ffcc00?text=RTX+4080', description: 'Unprecedented rendering power for 4K gaming.\n\n![rtx fans](https://placehold.co/800x400/1e1e1e/ffcc00?text=Triple+Fan+Cooling)' }
    ];
    for (const product of products) {
      await db.run(
        'INSERT INTO products (category_id, name, price, stock, image_url, description) VALUES (?, ?, ?, ?, ?, ?)',
        [product.category_id, product.name, product.price, product.stock, product.image_url, product.description]
      );
    }
  }
}


app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await db.get('SELECT * FROM users WHERE username = ?', [username]);
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  res.json({ id: user.id, username: user.username, role: user.role });
});

app.post('/api/auth/register', async (req, res) => {
  const { username, password } = req.body;
  try {
    const hash = await bcrypt.hash(password, 10);
    const result = await db.run('INSERT INTO users (username, password) VALUES (?, ?)', [username, hash]);
    res.json({ id: result.lastID, username, role: 'user' });
  } catch (err) {
    res.status(400).json({ error: 'Username may already exist' });
  }
});

app.get('/api/categories', async (req, res) => {
  const categories = await db.all('SELECT * FROM categories');
  res.json(categories);
});

app.post('/api/categories', async (req, res) => {
  const { name } = req.body;
  try {
    const result = await db.run('INSERT INTO categories (name) VALUES (?)', [name]);
    res.json({ id: result.lastID, name });
  } catch (err) {
    res.status(400).json({ error: 'Category creation failed' });
  }
});

app.get('/api/products', async (req, res) => {
  const { q, category } = req.query;
  let query = 'SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE 1=1';
  let params: any[] = [];
  
  if (q) {
    query += ' AND p.name LIKE ?';
    params.push(`%${q}%`);
  }
  if (category && category !== 'All') {
    query += ' AND c.name = ?';
    params.push(category);
  }
  
  const products = await db.all(query, params);
  res.json(products);
});

app.post('/api/products', async (req, res) => {
  const { category_id, name, description, price, stock, image_url } = req.body;
  const imgUrl = image_url || `https://placehold.co/400x300/1e1e1e/00d8ff?text=${encodeURIComponent(name)}`;
  const result = await db.run(
    'INSERT INTO products (category_id, name, description, price, stock, image_url) VALUES (?, ?, ?, ?, ?, ?)',
    [category_id, name, description, price, stock, imgUrl]
  );
  res.json({ id: result.lastID });
});

app.delete('/api/products/:id', async (req, res) => {
  await db.run('DELETE FROM products WHERE id = ?', [req.params.id]);
  res.json({ success: true });
});

app.get('/api/admin/low-stock', async (req, res) => {
  const products = await db.all('SELECT * FROM products WHERE stock < 10 ORDER BY stock ASC');
  res.json(products);
});

app.get('/api/orders', async (req, res) => {
  const { userId } = req.query;
  const orders = await db.all('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [userId]);
  for (let order of orders) {
    order.items = await db.all(
      `SELECT oi.*, p.name FROM order_items oi 
       JOIN products p ON oi.product_id = p.id 
       WHERE oi.order_id = ?`, 
      [order.id]
    );
  }
  res.json(orders);
});

app.post('/api/orders', async (req, res) => {
  const { userId, items, totalAmount } = req.body;
  if (!items || items.length === 0) return res.status(400).json({ error: 'Cart is empty' });
  
  try {
    await db.run('BEGIN TRANSACTION');
    // Check stock for all items
    for (const item of items) {
      const product = await db.get('SELECT stock FROM products WHERE id = ?', [item.product_id]);
      if (product.stock < item.quantity) {
        throw new Error(`Insufficient stock for product ID ${item.product_id}`);
      }
    }
    
    // Create order
    const orderResult = await db.run('INSERT INTO orders (user_id, total_amount) VALUES (?, ?)', [userId, totalAmount]);
    const orderId = orderResult.lastID;
    
    // Add items & update stock
    for (const item of items) {
      await db.run(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
        [orderId, item.product_id, item.quantity, item.price]
      );
      await db.run('UPDATE products SET stock = stock - ? WHERE id = ?', [item.quantity, item.product_id]);
    }
    
    await db.run('COMMIT');
    res.json({ orderId });
  } catch (err: any) {
    await db.run('ROLLBACK');
    res.status(400).json({ error: err.message });
  }
});


async function startServer() {
  await initDB();

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

app.patch('/api/products/:id/stock', async (req, res) => {
  await db.run('UPDATE products SET stock = ? WHERE id = ?', [req.body.stock, req.params.id]);
  res.json({ success: true });
});

app.get('/api/admin/orders', async (req, res) => {
  const orders = await db.all('SELECT orders.*, users.username FROM orders JOIN users ON orders.user_id = users.id ORDER BY created_at DESC');
  for (let order of orders) {
    order.items = await db.all(
      `SELECT oi.*, p.name FROM order_items oi 
       JOIN products p ON oi.product_id = p.id 
       WHERE oi.order_id = ?`, 
      [order.id]
    );
  }
  res.json(orders);
});

app.patch('/api/orders/:id/status', async (req, res) => {
  await db.run('UPDATE orders SET status = ? WHERE id = ?', [req.body.status, req.params.id]);
  res.json({ success: true });
});

startServer();

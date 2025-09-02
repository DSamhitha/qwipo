// server/index.js
const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

// Helpers
function buildCustomerListQuery(params) {
  const { q, city, state, pin, onlyOneAddress, hasMultipleAddresses, sortBy, sortDir, page = 1, pageSize = 10 } = params;
  const allowedSort = new Set(['first_name', 'last_name', 'phone_number', 'address_count', 'id']);
  const dir = (String(sortDir || '').toUpperCase() === 'DESC') ? 'DESC' : 'ASC';
  const sort = allowedSort.has(sortBy) ? sortBy : 'last_name';

  const whereClauses = [];
  const values = [];

  if (q) {
    whereClauses.push('(LOWER(c.first_name) LIKE ? OR LOWER(c.last_name) LIKE ? OR c.phone_number LIKE ?)');
    const needle = `%${String(q).toLowerCase()}%`;
    values.push(needle, needle, `%${q}%`);
  }

  if (city) {
    whereClauses.push('EXISTS (SELECT 1 FROM addresses a WHERE a.customer_id = c.id AND LOWER(a.city) = ?)');
    values.push(String(city).toLowerCase());
  }
  if (state) {
    whereClauses.push('EXISTS (SELECT 1 FROM addresses a2 WHERE a2.customer_id = c.id AND LOWER(a2.state) = ?)');
    values.push(String(state).toLowerCase());
  }
  if (pin) {
    whereClauses.push('EXISTS (SELECT 1 FROM addresses a3 WHERE a3.customer_id = c.id AND a3.pin_code = ?)');
    values.push(String(pin));
  }
  if (onlyOneAddress === '1') {
    whereClauses.push('(SELECT COUNT(*) FROM addresses a4 WHERE a4.customer_id = c.id) = 1');
  }
  if (hasMultipleAddresses === '1') {
    whereClauses.push('(SELECT COUNT(*) FROM addresses a5 WHERE a5.customer_id = c.id) >= 2');
  }

  const whereSQL = whereClauses.length ? `WHERE ${whereClauses.join(' AND ')}` : '';

  const baseSelect = `
    SELECT
      c.*,
      (SELECT COUNT(*) FROM addresses a WHERE a.customer_id = c.id) AS address_count
    FROM customers c
    ${whereSQL}
  `;

  const orderSQL = `ORDER BY ${sort} ${dir}`;
  const limit = Math.max(1, Math.min(100, parseInt(pageSize, 10) || 10));
  const offset = (Math.max(1, parseInt(page, 10) || 1) - 1) * limit;
  const pageSQL = `LIMIT ${limit} OFFSET ${offset}`;

  const countSQL = `SELECT COUNT(*) AS total FROM (${baseSelect}) t`;
  const finalSQL = `${baseSelect} ${orderSQL} ${pageSQL}`;
  return { countSQL, finalSQL, values, limit, offset };
}

// Routes

// Create customer (optionally with initial address)
app.post('/api/customers', (req, res) => {
  const { first_name, last_name, phone_number, address_details, city, state, pin_code } = req.body || {};

  if (!first_name || !last_name || !phone_number) {
    return res.status(400).json({ error: 'first_name, last_name, phone_number are required.' });
  }

  db.run(
    `INSERT INTO customers (first_name, last_name, phone_number) VALUES (?, ?, ?)`,
    [first_name.trim(), last_name.trim(), String(phone_number).trim()],
    function(err) {
      if (err) {
        if (String(err.message || '').includes('UNIQUE')) {
          return res.status(409).json({ error: 'Phone number already exists.' });
        }
        return res.status(500).json({ error: err.message });
      }
      const newCustomerId = this.lastID;

      // If initial address fields are present, create an address row
      if (address_details && city && state && pin_code) {
        db.run(
          `INSERT INTO addresses (customer_id, address_details, city, state, pin_code) VALUES (?, ?, ?, ?, ?)`,
          [newCustomerId, address_details.trim(), city.trim(), state.trim(), String(pin_code).trim()],
          function(aErr) {
            if (aErr) return res.status(500).json({ error: aErr.message });
            return res.status(201).json({ message: 'Customer created with initial address.', id: newCustomerId });
          }
        );
      } else {
        return res.status(201).json({ message: 'Customer created.', id: newCustomerId });
      }
    }
  );
});

// Get customers list (search, sort, pagination)
app.get('/api/customers', (req, res) => {
  const { countSQL, finalSQL, values } = buildCustomerListQuery(req.query);

  db.get(countSQL, values, (countErr, countRow) => {
    if (countErr) return res.status(500).json({ error: countErr.message });
    const total = countRow?.total || 0;

    db.all(finalSQL, values, (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({
        total,
        data: rows
      });
    });
  });
});

// Get single customer with addresses
app.get('/api/customers/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!id) return res.status(400).json({ error: 'Invalid id' });

  db.get(
    `SELECT c.*, (SELECT COUNT(*) FROM addresses a WHERE a.customer_id = c.id) AS address_count
     FROM customers c WHERE c.id = ?`,
    [id],
    (err, customer) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!customer) return res.status(404).json({ error: 'Customer not found' });

      db.all(`SELECT * FROM addresses WHERE customer_id = ? ORDER BY id DESC`, [id], (aErr, addresses) => {
        if (aErr) return res.status(500).json({ error: aErr.message });
        res.json({ customer, addresses });
      });
    }
  );
});

// Update customer
app.put('/api/customers/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!id) return res.status(400).json({ error: 'Invalid id' });

  const { first_name, last_name, phone_number } = req.body || {};
  if (!first_name || !last_name || !phone_number) {
    return res.status(400).json({ error: 'first_name, last_name, phone_number are required.' });
  }

  // Ensure unique phone_number across other customers
  db.get(`SELECT id FROM customers WHERE phone_number = ? AND id <> ?`, [String(phone_number).trim(), id], (uErr, row) => {
    if (uErr) return res.status(500).json({ error: uErr.message });
    if (row) return res.status(409).json({ error: 'Phone number already exists for another customer.' });

    db.run(
      `UPDATE customers SET first_name = ?, last_name = ?, phone_number = ? WHERE id = ?`,
      [first_name.trim(), last_name.trim(), String(phone_number).trim(), id],
      function(err) {
        if (err) return res.status(500).json({ error: err.message });
        if (this.changes === 0) return res.status(404).json({ error: 'Customer not found' });
        res.json({ message: 'Customer updated.' });
      }
    );
  });
});

// Delete customer (cascade deletes addresses)
app.delete('/api/customers/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!id) return res.status(400).json({ error: 'Invalid id' });

  db.run(`DELETE FROM customers WHERE id = ?`, [id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Customer not found' });
    res.json({ message: 'Customer deleted.' });
  });
});

// Address routes
app.post('/api/customers/:id/addresses', (req, res) => {
  const customer_id = parseInt(req.params.id, 10);
  const { address_details, city, state, pin_code } = req.body || {};

  if (!customer_id || !address_details || !city || !state || !pin_code) {
    return res.status(400).json({ error: 'customer_id, address_details, city, state, pin_code are required.' });
  }

  db.run(
    `INSERT INTO addresses (customer_id, address_details, city, state, pin_code) VALUES (?, ?, ?, ?, ?)`,
    [customer_id, address_details.trim(), city.trim(), state.trim(), String(pin_code).trim()],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ message: 'Address added.', id: this.lastID });
    }
  );
});

app.get('/api/customers/:id/addresses', (req, res) => {
  const customer_id = parseInt(req.params.id, 10);
  if (!customer_id) return res.status(400).json({ error: 'Invalid id' });

  db.all(`SELECT * FROM addresses WHERE customer_id = ? ORDER BY id DESC`, [customer_id], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ data: rows });
  });
});

app.put('/api/addresses/:addressId', (req, res) => {
  const addressId = parseInt(req.params.addressId, 10);
  const { address_details, city, state, pin_code } = req.body || {};
  if (!addressId || !address_details || !city || !state || !pin_code) {
    return res.status(400).json({ error: 'address_details, city, state, pin_code are required.' });
  }

  db.run(
    `UPDATE addresses SET address_details = ?, city = ?, state = ?, pin_code = ? WHERE id = ?`,
    [address_details.trim(), city.trim(), state.trim(), String(pin_code).trim(), addressId],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) return res.status(404).json({ error: 'Address not found' });
      res.json({ message: 'Address updated.' });
    }
  );
});

app.delete('/api/addresses/:addressId', (req, res) => {
  const addressId = parseInt(req.params.addressId, 10);
  if (!addressId) return res.status(400).json({ error: 'Invalid addressId' });

  db.run(`DELETE FROM addresses WHERE id = ?`, [addressId], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Address not found' });
    res.json({ message: 'Address deleted.' });
  });
});

// Mark "only one address" flag based on actual count
app.patch('/api/customers/:id/only-one-address', (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (!id) return res.status(400).json({ error: 'Invalid id' });

  db.get(`SELECT COUNT(*) AS cnt FROM addresses WHERE customer_id = ?`, [id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });

    const shouldFlag = row.cnt === 1 ? 1 : 0;
    db.run(`UPDATE customers SET only_one_address = ? WHERE id = ?`, [shouldFlag, id], function(uErr) {
      if (uErr) return res.status(500).json({ error: uErr.message });
      if (this.changes === 0) return res.status(404).json({ error: 'Customer not found' });

      if (shouldFlag) {
        res.json({ message: 'Flag set: customer has only one address.' });
      } else {
        res.json({ message: 'Flag cleared: customer does not have exactly one address.' });
      }
    });
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

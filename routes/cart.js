const express = require('express');
const pool = require('../db');
const router = express.Router();

router.post('/', async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  try {
    const [existing] = await pool.query('SELECT * FROM cart_items WHERE product_id = ?', [productId]);
    if (existing.length > 0) {
      await pool.query('UPDATE cart_items SET quantity = quantity + ? WHERE product_id = ?', [quantity, productId]);
    } else {
      await pool.query('INSERT INTO cart_items (product_id, quantity) VALUES (?, ?)', [productId, quantity]);
    }
    res.status(201).json({ message: 'Added to cart' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.patch('/:id', async (req, res) => {
  const { quantity } = req.body;
  try {
    const [existing] = await pool.query('SELECT quantity FROM cart_items WHERE id = ?', [req.params.id]);
    if (existing.length === 0) return res.status(404).json({ error: 'Item not found' });
    const newQuantity = existing[0].quantity + quantity;
    if (newQuantity <= 0) {
      await pool.query('DELETE FROM cart_items WHERE id = ?', [req.params.id]);
    } else {
      await pool.query('UPDATE cart_items SET quantity = ? WHERE id = ?', [newQuantity, req.params.id]);
    }
    res.json({ message: 'Cart updated' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT c.id, c.quantity, p.id as product_id, p.name, p.price, p.image 
      FROM cart_items c JOIN products p ON c.product_id = p.id
    `);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM cart_items WHERE id = ?', [req.params.id]);
    res.json({ message: 'Removed from cart' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
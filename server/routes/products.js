const express = require('express');
const router = express.Router();
const db = require('../db');
const { auth, checkRole } = require('../middleware/auth');

// @route   GET api/products
router.get('/', auth, async (req, res) => {
  try {
    const products = await db.products.find({}).sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// @route   POST api/products
router.post('/', [auth, checkRole(['admin', 'manager'])], async (req, res) => {
  const { name, description, priceHT, currency, category } = req.body;
  try {
    const newProduct = { name, description, priceHT, currency, category, createdAt: new Date() };
    const product = await db.products.insert(newProduct);
    res.json(product);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// @route   PUT api/products/:id
router.put('/:id', [auth, checkRole(['admin', 'manager'])], async (req, res) => {
  try {
    const product = await db.products.update({ _id: req.params.id }, { $set: req.body }, { returnUpdatedDocs: true });
    res.json(product);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// @route   DELETE api/products/:id
router.delete('/:id', [auth, checkRole(['admin'])], async (req, res) => {
  try {
    await db.products.remove({ _id: req.params.id });
    res.json({ msg: 'Product removed' });
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

module.exports = router;

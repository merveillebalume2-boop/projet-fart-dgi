const express = require('express');
const router = express.Router();
const db = require('../db');
const { auth } = require('../middleware/auth');

// @route   GET api/clients
router.get('/', auth, async (req, res) => {
  try {
    const clients = await db.clients.find({}).sort({ name: 1 });
    res.json(clients);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// @route   POST api/clients
router.post('/', auth, async (req, res) => {
  const { name, nif, address, email, phone } = req.body;
  try {
    const newClient = { name, nif, address, email, phone, createdAt: new Date() };
    const client = await db.clients.insert(newClient);
    res.json(client);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// @route   PUT api/clients/:id
router.put('/:id', auth, async (req, res) => {
  try {
    const client = await db.clients.update({ _id: req.params.id }, { $set: req.body }, { returnUpdatedDocs: true });
    res.json(client);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

module.exports = router;

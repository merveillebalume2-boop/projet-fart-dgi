const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const db = require('./db');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Init default user
const initAdmin = async () => {
  const admin = await db.users.findOne({ email: 'admin@test.com' });
  if (!admin) {
    const hashedPassword = await bcrypt.hash('adminpassword', 10);
    await db.users.insert({
      name: 'Administrateur',
      email: 'admin@test.com',
      password: hashedPassword,
      role: 'admin',
      createdAt: new Date()
    });
    console.log('Admin user created: admin@test.com / adminpassword');
  }
};
initAdmin();

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/clients', require('./routes/clients'));
app.use('/api/products', require('./routes/products'));
app.use('/api/invoices', require('./routes/invoices'));
app.use('/api/stats', require('./routes/stats'));

app.get('/', (req, res) => res.send('Billing API Local Mode Active'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

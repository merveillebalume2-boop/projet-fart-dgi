const express = require('express');
const router = express.Router();
const db = require('../db');
const { auth } = require('../middleware/auth');

router.get('/dashboard', auth, async (req, res) => {
  try {
    const invoices = await db.invoices.find({ status: { $ne: 'cancelled' } });
    
    let totalCA = 0;
    let totalVAT = 0;
    
    invoices.forEach(inv => {
      totalCA += inv.subtotalHT;
      totalVAT += inv.totalVAT;
    });

    const recentInvoicesRaw = await db.invoices.find({}).sort({ createdAt: -1 }).limit(5);
    const recentInvoices = await Promise.all(recentInvoicesRaw.map(async (inv) => {
      const client = await db.clients.findOne({ _id: inv.client });
      return { ...inv, client: { name: client?.name } };
    }));

    res.json({
      totalCA,
      totalVAT,
      invoiceCount: invoices.length,
      recentInvoices
    });
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

module.exports = router;

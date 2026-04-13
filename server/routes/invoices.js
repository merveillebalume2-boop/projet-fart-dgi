const express = require('express');
const router = express.Router();
const db = require('../db');
const { auth } = require('../middleware/auth');
const { generateInvoicePDF } = require('../controllers/reportController');

// Helper to populate
const populateInvoice = async (invoice) => {
  if (!invoice) return null;
  const client = await db.clients.findOne({ _id: invoice.client });
  return { ...invoice, client };
};

// Generate unique invoice number
const generateInvoiceNumber = async () => {
  const currentYear = new Date().getFullYear();
  const count = await db.invoices.count({
    createdAt: { 
      $gte: new Date(currentYear, 0, 1), 
      $lt: new Date(currentYear + 1, 0, 1) 
    }
  });
  const sequence = (count + 1).toString().padStart(4, '0');
  return `FACT-${currentYear}-${sequence}`;
};

// @route   GET api/invoices/:id/download
router.get('/:id/download', auth, async (req, res) => {
  try {
    await generateInvoicePDF(req.params.id, res);
  } catch (err) {
    console.error(err);
    res.status(500).send('Erreur lors de la génération du PDF');
  }
});

router.post('/', auth, async (req, res) => {
  const { client, items, currency } = req.body;
  const vatRate = 0.16;
  try {
    let subtotalHT = 0;
    let totalVAT = 0;
    const processedItems = items.map(item => {
      const lineHT = item.priceHT * item.quantity;
      const lineVAT = lineHT * vatRate;
      const lineTTC = lineHT + lineVAT;
      subtotalHT += lineHT;
      totalVAT += lineVAT;
      return { ...item, totalHT: lineHT, vatAmount: lineVAT, totalTTC: lineTTC };
    });
    const totalTTC = subtotalHT + totalVAT;
    const invoiceNumber = await generateInvoiceNumber();
    const newInvoice = {
      invoiceNumber, client, items: processedItems,
      subtotalHT, totalVAT, totalTTC, currency,
      createdBy: req.user.id, status: 'issued', createdAt: new Date()
    };
    const invoice = await db.invoices.insert(newInvoice);
    res.json(invoice);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

router.get('/', auth, async (req, res) => {
  try {
    const invoices = await db.invoices.find({}).sort({ createdAt: -1 });
    const populatedInvoices = await Promise.all(invoices.map(inv => populateInvoice(inv)));
    res.json(populatedInvoices);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const invoice = await db.invoices.findOne({ _id: req.params.id });
    if (!invoice) return res.status(404).json({ msg: 'Invoice not found' });
    const populated = await populateInvoice(invoice);
    res.json(populated);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

module.exports = router;

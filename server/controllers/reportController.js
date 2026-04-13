const PDFDocument = require('pdfkit');
const db = require('../db');

const generateInvoicePDF = async (invoiceId, res) => {
  try {
    const invoice = await db.invoices.findOne({ _id: invoiceId });
    if (!invoice) throw new Error('Invoice not found');
    
    const client = await db.clients.findOne({ _id: invoice.client });
    const fullInvoice = { ...invoice, client };

    const doc = new PDFDocument({ margin: 50 });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=invoice-${fullInvoice.invoiceNumber}.pdf`);
    doc.pipe(res);

    // Header (simplified for speed)
    doc.fontSize(20).text('FACTURE ÉLECTRONIQUE (RDC)', { align: 'center' }).moveDown();
    
    doc.fontSize(12).text(`Facture N°: ${fullInvoice.invoiceNumber}`);
    doc.text(`Date: ${new Date(fullInvoice.createdAt).toLocaleDateString()}`);
    doc.moveDown();

    doc.text(`Client: ${client?.name || 'N/A'}`);
    doc.text(`NIF Client: ${client?.nif || 'N/A'}`);
    doc.moveDown();

    // Table
    doc.text('Désignation | Qté | Prix HT | Total TTC', { underline: true });
    fullInvoice.items.forEach(item => {
      doc.text(`${item.name} | ${item.quantity} | ${item.priceHT} | ${item.totalTTC}`);
    });
    doc.moveDown();

    // Totals
    doc.text(`Sous-total HT: ${fullInvoice.subtotalHT} ${fullInvoice.currency}`);
    doc.text(`TVA (16%): ${fullInvoice.totalVAT} ${fullInvoice.currency}`);
    doc.fontSize(14).text(`TOTAL TTC: ${fullInvoice.totalTTC} ${fullInvoice.currency}`, { bold: true });

    doc.end();
  } catch (err) {
    console.error(err);
    res.status(500).send('Error generating PDF');
  }
};

module.exports = { generateInvoicePDF };

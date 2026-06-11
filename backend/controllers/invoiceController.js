const PDFDocument = require('pdfkit');
const Order = require('../models/Order');

exports.generateInvoice = async (req, res) => {
  try {
    const order = await Order.findOne({ orderId: req.params.orderId })
      .populate('customer')
      .populate('product')
      .populate('design')
      .populate('measurement');

    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=invoice-${order.orderId}.pdf`);
    doc.pipe(res);

    // Header
    doc.fillColor('#1a1a2e').rect(0, 0, 612, 80).fill();
    doc.fillColor('#ffffff').fontSize(24).font('Helvetica-Bold').text('✂ Smart Tailor', 50, 25);
    doc.fontSize(10).text('Your Trusted Tailoring Partner', 50, 52);

    // Invoice title
    doc.fillColor('#1a1a2e').fontSize(18).font('Helvetica-Bold').text('INVOICE', 450, 25);
    doc.fontSize(12).font('Helvetica').fillColor('#555555').text(`#${order.orderId}`, 450, 48);

    // Divider
    doc.moveDown(3);
    doc.strokeColor('#e0e0e0').lineWidth(1).moveTo(50, 100).lineTo(562, 100).stroke();

    // Customer info
    doc.fillColor('#333333').fontSize(12).font('Helvetica-Bold').text('Bill To:', 50, 115);
    doc.font('Helvetica').fontSize(11)
      .text(order.customer?.name || 'N/A', 50, 132)
      .text(order.customer?.phone || '', 50, 148)
      .text(order.customer?.address || '', 50, 164);

    // Order info
    doc.font('Helvetica-Bold').fontSize(12).text('Order Details:', 350, 115);
    doc.font('Helvetica').fontSize(11)
      .text(`Order Date: ${new Date(order.createdAt).toLocaleDateString()}`, 350, 132)
      .text(`Delivery Date: ${new Date(order.deliveryDate).toLocaleDateString()}`, 350, 148)
      .text(`Status: ${order.status}`, 350, 164);

    // Table header
    doc.fillColor('#1a1a2e').rect(50, 200, 512, 25).fill();
    doc.fillColor('#ffffff').fontSize(11).font('Helvetica-Bold')
      .text('Product', 60, 208)
      .text('Category', 200, 208)
      .text('Price', 500, 208, { width: 60, align: 'right' });

    // Table row
    doc.fillColor('#f9f9f9').rect(50, 225, 512, 30).fill();
    doc.fillColor('#333333').fontSize(11).font('Helvetica')
      .text(order.product?.name || 'N/A', 60, 233)
      .text(order.product?.category || '', 200, 233)
      .text(`₹${order.price}`, 500, 233, { width: 60, align: 'right' });

    // Measurements
    if (order.measurement) {
      const m = order.measurement;
      doc.moveDown(4);
      doc.fillColor('#1a1a2e').fontSize(13).font('Helvetica-Bold').text('Measurements (inches)', 50, 280);
      doc.strokeColor('#e0e0e0').lineWidth(1).moveTo(50, 296).lineTo(562, 296).stroke();
      const measurements = [
        ['Chest', m.chest], ['Waist', m.waist], ['Shoulder', m.shoulder],
        ['Sleeve', m.sleeve], ['Neck', m.neck], ['Hip', m.hip], ['Length', m.length],
      ].filter(([, v]) => v);

      let col = 0, row = 0;
      measurements.forEach(([label, value]) => {
        const x = 50 + col * 180;
        const y = 305 + row * 20;
        doc.fillColor('#555555').fontSize(10).font('Helvetica').text(`${label}: `, x, y, { continued: true });
        doc.fillColor('#111111').font('Helvetica-Bold').text(`${value}"`);
        col++;
        if (col > 2) { col = 0; row++; }
      });
    }

    // Total
    doc.fillColor('#1a1a2e').rect(400, 430, 162, 50).fill();
    doc.fillColor('#ffffff').fontSize(12).font('Helvetica-Bold').text('Total Amount', 410, 440);
    doc.fontSize(16).text(`₹${order.price}`, 410, 458);

    // QR Code
    if (order.qrCode) {
      doc.image(Buffer.from(order.qrCode.split(',')[1], 'base64'), 50, 430, { width: 80, height: 80 });
      doc.fillColor('#777777').fontSize(9).text('Scan to track order', 50, 515);
    }

    // Notes
    if (order.notes) {
      doc.fillColor('#555555').fontSize(10).font('Helvetica-Oblique').text(`Notes: ${order.notes}`, 50, 540);
    }

    // Footer
    doc.fillColor('#aaaaaa').fontSize(9).text('Thank you for choosing Smart Tailor!', 50, 750, { align: 'center', width: 512 });

    doc.end();
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Admin = require('../models/Admin');
const Customer = require('../models/Customer');
const Product = require('../models/Product');

const seed = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to DB for seeding...');

  await Admin.deleteMany();
  await Customer.deleteMany();
  await Product.deleteMany();

  const salt = await bcrypt.genSalt(10);
  await Admin.create({ username: 'admin', email: 'admin@smarttailor.com', password: await bcrypt.hash('admin123', salt) });

  await Customer.insertMany([
    { name: 'Rajesh Kumar', phone: '9876543210', address: 'MG Road, Bangalore' },
    { name: 'Priya Singh', phone: '9123456780', address: 'Koramangala, Bangalore' },
    { name: 'Mohammed Ali', phone: '9988776655', address: 'Frazer Town, Bangalore' },
  ]);

  await Product.insertMany([
    { name: 'Classic Shirt', category: 'Shirt', price: 800, description: 'Hand-stitched formal shirt', estimatedDays: 3 },
    { name: 'Designer Kurta', category: 'Kurta', price: 1200, description: 'Traditional embroidered kurta', estimatedDays: 5 },
    { name: 'Formal Pant', category: 'Pant', price: 900, description: 'Tailored dress pant', estimatedDays: 2 },
    { name: 'Sherwani Premium', category: 'Sherwani', price: 5000, description: 'Wedding sherwani with zari work', estimatedDays: 10 },
    { name: 'Silk Blouse', category: 'Blouse', price: 600, description: 'Silk blouse with designer back', estimatedDays: 2 },
  ]);

  console.log('✅ Seed data inserted');
  console.log('👤 Admin login: username=admin, password=admin123');
  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });

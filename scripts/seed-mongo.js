require('dotenv').config({ path: '.env.local' });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('Please define the MONGODB_URI environment variable inside .env.local');
  process.exit(1);
}

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, required: true, default: 'cashier' },
});

const User = mongoose.models.User || mongoose.model('User', userSchema);

const posConfigSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
  value: { type: String, required: true },
});

const PosConfig = mongoose.models.PosConfig || mongoose.model('PosConfig', posConfigSchema);

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI, { family: 4 });
    console.log('Connected to MongoDB');

    const adminExists = await User.findOne({ username: 'admin' });
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash('admin', 10);
      await User.create({
        username: 'admin',
        password: hashedPassword,
        role: 'admin',
      });
      console.log('Created default admin user (username: admin, password: admin)');
    } else {
      console.log('Admin user already exists');
    }

    const configExists = await PosConfig.findOne({ key: 'pos_main_config' });
    if (!configExists) {
      await PosConfig.create({
        key: 'pos_main_config',
        value: JSON.stringify({
          taxPercentage: 18,
          serviceChargePercentage: 10,
          ssclPercentage: 2.5,
          receiptHeader: 'Rubber Estate POS',
          receiptFooter: 'Thank you for dining with us!',
          printerIp: '192.168.1.100',
          printerPort: 9100,
        }),
      });
      console.log('Created default POS configuration');
    } else {
      console.log('POS configuration already exists');
    }

    console.log('Database initialization complete!');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
}

seed();

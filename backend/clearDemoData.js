require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Category = require('./models/Category');
const Product = require('./models/Product');
const Order = require('./models/Order');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/novacart_db';

async function clearDemoData() {
  await mongoose.connect(MONGO_URI);
  const demoCustomer = await User.findOne({ email: 'user@novacart.com' });
  const [products, categories, orders] = await Promise.all([
    Product.deleteMany({}),
    Category.deleteMany({}),
    Order.deleteMany({}),
  ]);

  if (demoCustomer) await User.findByIdAndDelete(demoCustomer._id);

  console.log(JSON.stringify({
    productsRemoved: products.deletedCount,
    categoriesRemoved: categories.deletedCount,
    ordersRemoved: orders.deletedCount,
    demoCustomerRemoved: Boolean(demoCustomer),
    adminPreserved: true,
  }, null, 2));
  await mongoose.disconnect();
}

clearDemoData().catch((error) => {
  console.error('Could not clear demo data:', error.message);
  process.exitCode = 1;
});

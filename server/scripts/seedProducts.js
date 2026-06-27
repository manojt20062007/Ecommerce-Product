const dotenv = require('dotenv');
dotenv.config();
const mongoose = require('mongoose');
const Product = require('../models/Product');

const samples = [
  {
    title: 'Classic White Tee',
    description: 'A comfortable classic white t-shirt made from organic cotton.',
    price: 19.99,
    discount: 10,
    category: 'T-Shirts',
    subcategory: 'Basics',
    brand: 'Everyday Co',
    colors: ['White'],
    sizes: ['S', 'M', 'L', 'XL'],
    stock: 120,
    images: [{ publicId: 'seed/white-tee', url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=600&q=80' }],
    rating: 4.2,
    featured: true
  },
  {
    title: 'Blue Denim Jacket',
    description: 'Stylish blue denim jacket with a relaxed fit.',
    price: 79.99,
    discount: 20,
    category: 'Jackets',
    subcategory: 'Denim',
    brand: 'Denimo',
    colors: ['Blue'],
    sizes: ['M', 'L', 'XL'],
    stock: 45,
    images: [{ publicId: 'seed/denim-jacket', url: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=600&q=80' }],
    rating: 4.6,
    featured: false
  },
  {
    title: 'Grey Joggers',
    description: 'Comfort-fit joggers for everyday wear.',
    price: 39.5,
    discount: 0,
    category: 'Bottoms',
    subcategory: 'Joggers',
    brand: 'ComfyWear',
    colors: ['Grey', 'Black'],
    sizes: ['S', 'M', 'L'],
    stock: 200,
    images: [{ publicId: 'seed/joggers', url: 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=600&q=80' }],
    rating: 4.0,
    featured: false
  }
];

async function main() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/ecommerce', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('Connected to MongoDB');

    // Clear existing sample products with seed publicIds
    await Product.deleteMany({ 'images.publicId': { $regex: '^seed/' } });

    const created = await Product.insertMany(samples);
    console.log(`Inserted ${created.length} products`);
  } catch (err) {
    console.error('Seeding failed', err);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

main();

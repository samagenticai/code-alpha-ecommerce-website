require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Category = require('./models/Category');
const Product = require('./models/Product');
const Order = require('./models/Order');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/novacart_db';

const seedData = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log(`🌱 Connected to MongoDB for seeding: ${MONGO_URI}`);

    // Clear existing data
    await User.deleteMany({});
    await Category.deleteMany({});
    await Product.deleteMany({});
    await Order.deleteMany({});
    console.log('🧹 Cleared existing database records.');

    // 1. Seed Users
    const adminUser = await User.create({
      name: 'NovaCart Admin',
      email: 'admin@novacart.com',
      password: 'password123',
      role: 'admin',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
    });

    const standardUser = await User.create({
      name: 'Sarah Jenkins',
      email: 'user@novacart.com',
      password: 'password123',
      role: 'user',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80',
    });

    console.log('👤 Users created:');
    console.log('   Admin:    admin@novacart.com / password123');
    console.log('   Customer: user@novacart.com / password123');

    // 2. Seed Categories
    const categoriesData = [
      {
        name: 'Electronics',
        icon: 'Cpu',
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80',
        description: 'Next-generation audio, keyboards, computing & smart gadgets',
      },
      {
        name: 'Fashion',
        icon: 'Shirt',
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80',
        description: 'Luxury apparel, designer watches, eyewear & handcrafted bags',
      },
      {
        name: 'Accessories',
        icon: 'Watch',
        image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&auto=format&fit=crop&q=80',
        description: 'Curated premium daily carry and artisan leather items',
      },
      {
        name: 'Home & Living',
        icon: 'Home',
        image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&auto=format&fit=crop&q=80',
        description: 'Modern ambient lighting, coffee drippers & minimalist decor',
      },
      {
        name: 'Beauty & Wellness',
        icon: 'Sparkles',
        image: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=600&auto=format&fit=crop&q=80',
        description: 'Organic skincare, fragrances, and wellness essentials',
      },
      {
        name: 'Gaming',
        icon: 'Gamepad2',
        image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&auto=format&fit=crop&q=80',
        description: 'High-performance mechanical keyboards, headsets & gear',
      },
    ];

    const seededCategories = await Category.insertMany(categoriesData);
    console.log(`📁 Seeded ${seededCategories.length} categories.`);

    // 3. Seed Products with specifications, multi-images and reviews
    const productsData = [
      {
        name: 'AcoustiQ Apex Wireless ANC Headphones',
        description: 'Flagship audiophile-grade over-ear wireless headphones with adaptive hybrid active noise cancellation, custom 45mm neodymium drivers, and ultra-plush memory foam earcups.',
        price: 279.99,
        oldPrice: 349.99,
        discount: 20,
        category: 'Electronics',
        brand: 'AcoustiQ Audio',
        images: [
          'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800&auto=format&fit=crop&q=80',
        ],
        specifications: {
          'Battery Life': '42 Hours with ANC On',
          'Bluetooth': 'Version 5.3 with aptX HD & LDAC',
          'Charging': 'USB-C Fast Charging (10 min = 5 hours)',
          'Weight': '258 grams',
          'Noise Cancellation': 'Hybrid Active ANC (-38dB)',
          'Warranty': '2 Years International',
        },
        rating: 4.9,
        numReviews: 3,
        reviews: [
          {
            user: standardUser._id,
            name: 'Sarah Jenkins',
            rating: 5,
            comment: 'Unbelievable soundstage and the ANC is completely silent on airplanes. Best purchase of the year!',
          },
          {
            name: 'Marcus Vance',
            rating: 5,
            comment: 'Deep punchy bass without overpowering the mids. Build quality feels like a $600 pair.',
          },
        ],
        stock: 28,
        sold: 142,
        featured: true,
        isActive: true,
      },
      {
        name: 'Aethelgard Chronograph Minimalist Watch',
        description: 'Handcrafted luxury wristwatch featuring sapphire crystal glass, genuine full-grain Italian leather strap, 5ATM water resistance, and an ultra-precise Japanese quartz movement.',
        price: 189.50,
        oldPrice: 240.00,
        discount: 21,
        category: 'Fashion',
        brand: 'Aethelgard Timepieces',
        images: [
          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&auto=format&fit=crop&q=80',
        ],
        specifications: {
          'Case Material': '316L Surgical Stainless Steel',
          'Glass': 'Double-Domed Sapphire Crystal',
          'Strap': 'Italian Saddle Leather (20mm interchangeable)',
          'Water Resistance': '50 Meters / 5 ATM',
          'Movement': 'Miyota Chronograph Quartz',
          'Case Diameter': '40mm',
        },
        rating: 4.8,
        numReviews: 2,
        reviews: [
          {
            name: 'David Chen',
            rating: 5,
            comment: 'Gets compliments everywhere I go. The minimalist face is pure elegance.',
          },
        ],
        stock: 14,
        sold: 89,
        featured: true,
        isActive: true,
      },
      {
        name: 'KeyCraft Pro RGB Mechanical Keyboard',
        description: 'Hot-swappable custom mechanical keyboard with CNC aluminum frame, lubricated Gateron Pro switches, PBT double-shot keycaps, and triple-mode wireless connectivity.',
        price: 145.00,
        oldPrice: 175.00,
        discount: 17,
        category: 'Gaming',
        brand: 'KeyCraft Labs',
        images: [
          'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=800&auto=format&fit=crop&q=80',
        ],
        specifications: {
          'Layout': '75% Compact (84 Keys)',
          'Switches': 'Gateron Pro Yellow (Linear, Pre-lubed)',
          'Connectivity': 'Bluetooth 5.2 / 2.4GHz / USB-C',
          'Battery': '4000mAh (Up to 200 hours RGB off)',
          'Backlight': 'Per-key South-Facing RGB',
        },
        rating: 4.9,
        numReviews: 4,
        reviews: [
          {
            name: 'Alex Rivera',
            rating: 5,
            comment: 'The typing sound is so deep and creamy right out of the box! Zero key wobble.',
          },
        ],
        stock: 35,
        sold: 210,
        featured: true,
        isActive: true,
      },
      {
        name: 'Milanese Polarized Titanium Sunglasses',
        description: 'Featherlight aerospace-grade titanium frame with Category 3 UV400 polarized emerald gradient lenses and anti-scratch hydrophobic coating.',
        price: 98.00,
        oldPrice: 130.00,
        discount: 25,
        category: 'Accessories',
        brand: 'Nova Eyewear',
        images: [
          'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800&auto=format&fit=crop&q=80',
        ],
        specifications: {
          'Frame Material': 'Grade 5 Japanese Titanium',
          'Lens Protection': '100% UV400 + Polarized Glare Block',
          'Weight': 'Only 18 grams',
          'Hinge': 'Spring-loaded German OBE hinges',
        },
        rating: 4.7,
        numReviews: 1,
        stock: 19,
        sold: 64,
        featured: false,
        isActive: true,
      },
      {
        name: 'Vortex Studio Ceramic Pour-Over Set',
        description: 'Hand-thrown matte black ceramic dripper with precision internal vortex ridges, heat-resistant borosilicate glass carafe, and walnut wood base.',
        price: 46.00,
        oldPrice: 55.00,
        discount: 16,
        category: 'Home & Living',
        brand: 'Vortex Brew',
        images: [
          'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&auto=format&fit=crop&q=80',
        ],
        specifications: {
          'Capacity': '600ml / 4 Cups',
          'Material': 'High-Fired Matte Ceramic & Borosilicate',
          'Filter Compatibility': 'Standard V60 02 Filters',
          'Dishwasher Safe': 'Yes (Carafe & Dripper)',
        },
        rating: 4.8,
        numReviews: 2,
        stock: 42,
        sold: 115,
        featured: false,
        isActive: true,
      },
      {
        name: 'Heritage Full-Grain Leather Weekender Bag',
        description: 'Exquisite vegetable-tanned full-grain buffalo leather duffle bag with padded 16-inch laptop compartment, shoe pocket, and solid antique brass YKK zippers.',
        price: 219.00,
        oldPrice: 289.00,
        discount: 24,
        category: 'Fashion',
        brand: 'Heritage Craft',
        images: [
          'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=80',
        ],
        specifications: {
          'Dimensions': '52cm x 28cm x 26cm (Cabin Approved)',
          'Material': 'Full-Grain Vegetable Tanned Leather',
          'Hardware': 'Solid Brass YKK Excella Zippers',
          'Capacity': '45 Liters',
        },
        rating: 4.9,
        numReviews: 3,
        stock: 8,
        sold: 52,
        featured: true,
        isActive: true,
      },
      {
        name: 'Lumina Qi2 Wireless Smart Desk Lamp',
        description: 'Architectural aluminum task light with 15W Qi2 fast wireless phone charger, continuous dimming touch bar, circadian rhythm auto-adjusting color temperature.',
        price: 89.99,
        oldPrice: 110.00,
        discount: 18,
        category: 'Home & Living',
        brand: 'Lumina Tech',
        images: [
          'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1534349762230-e0cadf78f5da?w=800&auto=format&fit=crop&q=80',
        ],
        specifications: {
          'Color Temperature': '2700K (Warm) - 6500K (Daylight)',
          'Brightness': '1000 Lumens (CRI > 95)',
          'Wireless Charging': '15W Fast Charge with MagSafe compatibility',
          'Power Input': 'USB-C PD 30W Adapter included',
        },
        rating: 4.6,
        numReviews: 2,
        stock: 25,
        sold: 78,
        featured: false,
        isActive: true,
      },
      {
        name: 'Ignite Pro Nitro Running Shoes',
        description: 'Elite marathon running shoes with nitrogen-infused supercritical foam midsole, full-length carbon fiber propulsion plate, and ultra-breathable engineered mono-mesh.',
        price: 159.00,
        oldPrice: 199.00,
        discount: 20,
        category: 'Fashion',
        brand: 'Ignite Performance',
        images: [
          'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800&auto=format&fit=crop&q=80',
        ],
        specifications: {
          'Weight': '198 grams (Size 9)',
          'Drop': '8mm (Heel 38mm / Forefoot 30mm)',
          'Plate': 'Full Carbon Fiber Thermo-Polymer Plate',
          'Outsole': 'High-abrasion Continental Rubber',
        },
        rating: 4.9,
        numReviews: 5,
        stock: 22,
        sold: 165,
        featured: true,
        isActive: true,
      },
      {
        name: 'Botanica Luxe Rejuvenating Facial Elixir',
        description: 'Cold-pressed 100% organic botanical face oil infused with blue tansy, rosehip seed, squalane, and vitamin C for intense hydration and youthful glow.',
        price: 54.00,
        oldPrice: 68.00,
        discount: 21,
        category: 'Beauty & Wellness',
        brand: 'Botanica Labs',
        images: [
          'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1608248597359-2ff964585c57?w=800&auto=format&fit=crop&q=80',
        ],
        specifications: {
          'Volume': '50ml / 1.7 fl oz',
          'Skin Type': 'All Skin Types (Non-comedogenic)',
          'Certifications': 'Cruelty-Free, Vegan, 100% Organic',
          'Key Actives': 'Blue Tansy, Rosehip, Squalane, Tetrahexyldecyl Ascorbate',
        },
        rating: 4.7,
        numReviews: 2,
        stock: 38,
        sold: 94,
        featured: false,
        isActive: true,
      },
      {
        name: 'CyberPulse Wireless Precision Gaming Mouse',
        description: 'Ultra-lightweight 49g wireless esports mouse with 32,000 DPI optical sensor, optical switches, and 8,000Hz hyper-polling rate.',
        price: 89.00,
        oldPrice: 119.00,
        discount: 25,
        category: 'Gaming',
        brand: 'CyberPulse',
        images: [
          'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&auto=format&fit=crop&q=80',
        ],
        specifications: {
          'Weight': '49 grams (Honeycomb internal frame)',
          'Sensor': 'PixArt PAW3395 (32,000 DPI, 650 IPS)',
          'Polling Rate': 'Up to 8000Hz wireless polling',
          'Battery Life': '90 Hours continuous gaming',
        },
        rating: 4.8,
        numReviews: 3,
        stock: 31,
        sold: 130,
        featured: false,
        isActive: true,
      },
      {
        name: 'AromaNova Smart Ultrasonic Diffuser',
        description: 'Whisper-quiet ambient ultrasonic essential oil diffuser with ambient warm glowing night lamp, customizable app timer, and auto-shutoff.',
        price: 39.99,
        oldPrice: 49.99,
        discount: 20,
        category: 'Home & Living',
        brand: 'AromaNova',
        images: [
          'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=800&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1543857778-c4a1a3e0b2eb?w=800&auto=format&fit=crop&q=80',
        ],
        specifications: {
          'Water Tank': '500ml (Up to 16 hours continuous mist)',
          'Coverage': 'Up to 400 sq ft',
          'Noise Level': '< 20dB (Whisper quiet)',
          'Lighting': '7 Breathing Ambient Mood Colors',
        },
        rating: 4.6,
        numReviews: 1,
        stock: 4, // Low stock demo!
        sold: 86,
        featured: false,
        isActive: true,
      },
      {
        name: 'Nomad MagSafe Carbon Fiber Wallet',
        description: 'RFID-blocking aerospace carbon fiber slim cardholder with integrated MagSafe magnets, cash band, and quick-eject trigger.',
        price: 42.00,
        oldPrice: 55.00,
        discount: 23,
        category: 'Accessories',
        brand: 'Nomad Gear',
        images: [
          'https://images.unsplash.com/photo-1627123424574-724758594e93?w=800&auto=format&fit=crop&q=80',
        ],
        specifications: {
          'Capacity': '1-12 Cards + 10 Folded Bills',
          'Material': '3K Real Carbon Fiber & Anodized Gunmetal',
          'Protection': 'Military-Grade RFID/NFC Blocking',
          'Thickness': 'Only 6mm slim profile',
        },
        rating: 4.8,
        numReviews: 3,
        stock: 50,
        sold: 198,
        featured: false,
        isActive: true,
      },
    ];

    const seededProducts = await Product.insertMany(productsData);
    console.log(`📦 Seeded ${seededProducts.length} high-spec products.`);

    // 4. Seed Sample Orders for Admin Dashboard Analytics
    const sampleOrders = [
      {
        user: standardUser._id,
        orderItems: [
          {
            product: seededProducts[0]._id,
            name: seededProducts[0].name,
            image: seededProducts[0].images[0],
            price: seededProducts[0].price,
            quantity: 1,
          },
          {
            product: seededProducts[4]._id,
            name: seededProducts[4].name,
            image: seededProducts[4].images[0],
            price: seededProducts[4].price,
            quantity: 2,
          },
        ],
        shippingAddress: {
          fullName: 'Sarah Jenkins',
          email: 'user@novacart.com',
          phone: '+92 300 1234567',
          address: 'Apartment 4B, Gulberg Greens Expressway',
          city: 'Islamabad',
          postalCode: '44000',
          country: 'Pakistan',
        },
        paymentMethod: 'Demo Online Payment',
        paymentStatus: 'Paid',
        orderStatus: 'Delivered',
        subtotal: 371.99,
        discount: 20.0,
        shippingFee: 0.0,
        totalPrice: 351.99,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48),
      },
      {
        user: standardUser._id,
        orderItems: [
          {
            product: seededProducts[1]._id,
            name: seededProducts[1].name,
            image: seededProducts[1].images[0],
            price: seededProducts[1].price,
            quantity: 1,
          },
        ],
        shippingAddress: {
          fullName: 'Sarah Jenkins',
          email: 'user@novacart.com',
          phone: '+92 300 1234567',
          address: 'Apartment 4B, Gulberg Greens Expressway',
          city: 'Islamabad',
          postalCode: '44000',
          country: 'Pakistan',
        },
        paymentMethod: 'Cash on Delivery',
        paymentStatus: 'Pending',
        orderStatus: 'Processing',
        subtotal: 189.5,
        discount: 0,
        shippingFee: 9.99,
        totalPrice: 199.49,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12),
      },
    ];

    const seededOrders = await Order.insertMany(sampleOrders);
    console.log(`🧾 Seeded ${seededOrders.length} sample orders.`);

    console.log('🎉 Database seeding complete successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

seedData();

// ============================================================
//  COLLECTION HUB — server.js
// ============================================================

require('dotenv').config();
const express  = require('express');
const mongoose = require('mongoose');
const cors     = require('cors');
const path     = require('path');

const app = express();

// ── MIDDLEWARE ──────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── API ROUTES (MOVED ABOVE STATIC) ─────────────────────────
app.use('/api/auth',     require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/orders',   require('./routes/orders'));

// ── HEALTH CHECK ────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Collection Hub API is running',
    dbState: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString()
  });
});

// ── SERVE FRONTEND (STATIC) ─────────────────────────────────
app.use(express.static(path.join(__dirname, 'public')));

// ── CATCH-ALL (MUST BE LAST) ────────────────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ── MONGODB ATLAS CONNECTION ────────────────────────────────
const MONGO_URI = process.env.MONGO_URI;
if (!MONGO_URI) {
  console.error('❌  MONGO_URI is not set in .env file. Exiting.');
  process.exit(1);
}

mongoose
  .connect(MONGO_URI)
  .then(async () => {
    console.log('✅  MongoDB Atlas connected successfully');
    await seedAdminAndProducts();

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`🚀  Server running → http://localhost:${PORT}`);
      console.log(`📦  API available  → http://localhost:${PORT}/api`);
    });
  })
  .catch((err) => {
    console.error('❌  MongoDB connection failed:', err.message);
    process.exit(1);
  });

// ── SEED DEFAULT DATA ────────────────────────────────────────
async function seedAdminAndProducts() {
  const Admin   = require('./models/Admin');
  const Product = require('./models/Product');

  const adminExists = await Admin.findOne({
    username: process.env.ADMIN_USERNAME || 'admin'
  });

  if (!adminExists) {
    const bcrypt = require('bcryptjs');
    const hash   = await bcrypt.hash(
      process.env.ADMIN_PASSWORD || 'collection2025',
      10
    );

    await Admin.create({
      username: process.env.ADMIN_USERNAME || 'admin',
      password: hash
    });

    console.log('✅  Admin account created  → username: admin');
  }

  const count = await Product.countDocuments();
  if (count === 0) {
    await Product.insertMany(SAMPLE_PRODUCTS);
    console.log(`✅  ${SAMPLE_PRODUCTS.length} sample products seeded`);
  }
}
// ── SAMPLE PRODUCTS ──────────────────────────────────────────
const SAMPLE_PRODUCTS = [
  { name:'Kanjivaram Silk Saree',    category:'Fancy Sarees',        price:2499, mrp:3499, description:'Authentic Kanjivaram silk with rich zari border. Perfect for weddings and festive occasions. 6 meters with unstitched blouse piece.', imageUrl:'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80', emoji:'🥻', sizes:[], featured:true  },
  { name:'Handloom Cotton Saree',    category:'Cotton Sarees',       price:899,  mrp:1299, description:'Soft breathable handloom cotton in vibrant checks. Ideal for daily wear and office. Comes with matching blouse piece.',                imageUrl:'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=600&q=80', emoji:'🥻', sizes:[], featured:true  },
  { name:'Banarasi Georgette Saree', category:'Fancy Sarees',        price:1899, mrp:2599, description:'Lightweight Banarasi georgette with intricate floral embroidery. Drapes beautifully for parties and celebrations.',                   imageUrl:'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=600&q=80', emoji:'🥻', sizes:[], featured:true  },
  { name:'Ready Made Blouse - Silk', category:'Ready Made Blouses',  price:599,  mrp:849,  description:'Pre-stitched silk blouse with hook-eye closure. Available in multiple sizes. Embellished with golden border.',                         imageUrl:'', emoji:'👗', sizes:['XS','S','M','L','XL','XXL'], featured:true  },
  { name:'Chanderi Cotton-Silk',     category:'Cotton Sarees',       price:1199, mrp:1699, description:'Delicate Chanderi weave in cotton-silk blend. Lightweight and elegant with subtle zari motifs.',                                       imageUrl:'', emoji:'🥻', sizes:[], featured:false },
  { name:'Patola Print Saree',       category:'Fancy Sarees',        price:1599, mrp:2299, description:'Vibrant Patola-inspired double ikat print. Rich jewel tones with traditional geometric pattern.',                                       imageUrl:'', emoji:'🥻', sizes:[], featured:false },
  { name:'Embroidered Anarkali Suit',category:'Ethnic Wears',        price:1299, mrp:1899, description:'Full length Anarkali with floral thread embroidery. Comes with dupatta. Perfect for festivals.',                                        imageUrl:'', emoji:'👘', sizes:['S','M','L','XL'], featured:true  },
  { name:'Economy Cotton Saree',     category:'Low Cost Sarees',     price:399,  mrp:599,  description:'Good quality everyday cotton saree in assorted prints. Comfortable and easy to maintain.',                                              imageUrl:'', emoji:'🥻', sizes:[], featured:false },
  { name:'Pochampally Ikat Saree',   category:'Cotton Sarees',       price:799,  mrp:1099, description:'Authentic Pochampally ikat from Telangana. Rich in tradition with geometric diamond patterns.',                                         imageUrl:'', emoji:'🥻', sizes:[], featured:false },
  { name:'Net Saree with Embroidery',category:'Fancy Sarees',        price:2199, mrp:2999, description:'Elegant net saree with hand-embroidered sequin work. Perfect for evening events and parties.',                                          imageUrl:'', emoji:'🥻', sizes:[], featured:false },
  { name:'Cotton Churidar Set',      category:'Ethnic Wears',        price:849,  mrp:1199, description:'Comfortable cotton churidar with matching dupatta. Kurthi with light block print. Ideal for casual outings.',                           imageUrl:'', emoji:'👗', sizes:['S','M','L','XL'], featured:false },
  { name:'Budget Poly Saree',        category:'Low Cost Sarees',     price:299,  mrp:449,  description:'Affordable poly fabric saree in bright solid colors. Easy to drape and machine washable.',                                              imageUrl:'', emoji:'🥻', sizes:[], featured:false },
  { name:'Ready Made Blouse - Cotton',category:'Ready Made Blouses', price:399,  mrp:599,  description:'Comfortable pre-stitched cotton blouse. Perfect for everyday sarees. Round neck with back buttons.',                                    imageUrl:'', emoji:'👗', sizes:['XS','S','M','L','XL','XXL'], featured:false },
  { name:'Linen Saree',              category:'Cotton Sarees',       price:1099, mrp:1499, description:'Premium linen saree with contrast border. Crisp texture, ideal for office and formal occasions.',                                       imageUrl:'', emoji:'🥻', sizes:[], featured:false },
  { name:'Designer Kurti',           category:'Ethnic Wears',        price:699,  mrp:999,  description:'Trendy printed kurti in rayon fabric. A-line silhouette with 3/4 sleeves. Perfect for all seasons.',                                    imageUrl:'', emoji:'👔', sizes:['XS','S','M','L','XL'], featured:false },
];

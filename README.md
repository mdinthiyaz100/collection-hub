# 🛍️ COLLECTION HUB v2 — Full-Stack E-Commerce
### MongoDB Atlas · Node.js · JWT Auth · Zero localStorage

---

## 📁 Project Structure

```
collection-hub-v2/
└── backend/
    ├── server.js              ← Entry point (connects Atlas, starts Express)
    ├── package.json
    ├── .env                   ← Your secrets (MONGO_URI, JWT_SECRET, etc.)
    ├── models/
    │   ├── Admin.js           ← Admin user schema
    │   ├── Product.js         ← Product schema
    │   └── Order.js           ← Order schema (customer + items + status)
    ├── routes/
    │   ├── auth.js            ← POST /api/auth/login (JWT)
    │   ├── products.js        ← CRUD for products
    │   └── orders.js          ← Place order, track, admin manage
    ├── middleware/
    │   └── auth.js            ← JWT verification middleware
    └── public/
        └── index.html         ← Complete frontend (served by Express)
```

---

## 🚀 Step-by-Step Setup

### Step 1 — Install Node.js
Download from https://nodejs.org (choose LTS version)

### Step 2 — Navigate to backend folder
```bash
cd collection-hub-v2/backend
```

### Step 3 — Install dependencies
```bash
npm install
```

### Step 4 — Configure your .env file
The `.env` file is already created with your Atlas URI. Verify it looks like this:
```
PORT=5000
MONGO_URI=mongodb+srv://admin:admin123@cluster0.pfowxgm.mongodb.net/collectionHub?retryWrites=true&w=majority
JWT_SECRET=collectionhub_jwt_super_secret_2025
ADMIN_USERNAME=admin
ADMIN_PASSWORD=collection2025
```

### Step 5 — Allow your IP in MongoDB Atlas
1. Go to https://cloud.mongodb.com
2. Click your cluster → **Network Access**
3. Click **Add IP Address**
4. Choose **Allow Access from Anywhere** (0.0.0.0/0) → Confirm
   *(You can restrict this later for production)*

### Step 6 — Start the server
```bash
npm start
```

You should see:
```
✅  MongoDB Atlas connected successfully
✅  Admin account created  → username: admin
✅  15 sample products seeded
🚀  Server running → http://localhost:5000
📦  API available  → http://localhost:5000/api
```

### Step 7 — Open the website
Visit: **http://localhost:5000**

---

## 🔑 Admin Panel Access

| Field    | Value           |
|----------|-----------------|
| URL      | http://localhost:5000 → click **Admin** button |
| Username | `admin`         |
| Password | `collection2025` |

Admin credentials are stored **only** in your `.env` file and MongoDB.
They are **never** exposed in the frontend code.

---

## 📡 API Endpoints

### Public (no login required)
| Method | URL | Description |
|--------|-----|-------------|
| GET | `/api/health` | Server & DB health check |
| GET | `/api/products` | All products (supports ?category, ?search, ?featured) |
| GET | `/api/products/:id` | Single product |
| POST | `/api/orders` | Place a new COD order |
| GET | `/api/orders/track/:query` | Track by Order ID or phone |

### Admin (requires Bearer token from login)
| Method | URL | Description |
|--------|-----|-------------|
| POST | `/api/auth/login` | Login → returns JWT |
| GET | `/api/auth/verify` | Verify token is valid |
| GET | `/api/orders` | All orders |
| GET | `/api/orders/stats` | Dashboard stats |
| PATCH | `/api/orders/:id/status` | Update order status |
| POST | `/api/products` | Add product |
| PUT | `/api/products/:id` | Update product |
| DELETE | `/api/products/:id` | Delete product |

---

## 💾 Database Schemas

### Order (saved to MongoDB when customer places order)
```js
{
  orderId:  "CH-847291",          // auto-generated unique ID
  customer: {
    name:    "Priya Sharma",
    phone:   "9876543210",
    address: "123 Main St, Puttaparthi",
    pincode: "515134"
  },
  items: [{
    productId, name, price, qty, size, emoji
  }],
  subtotal: 1799,
  shipping: 0,                    // free above ₹999
  total:    1799,
  status:   "Placed",             // Placed → Packed → Shipped → Delivered
  paymentMethod: "COD",
  createdAt, updatedAt
}
```

### Product
```js
{
  name, category, price, mrp,
  description, imageUrl, emoji,
  sizes: [],          // for blouses: ['XS','S','M','L','XL','XXL']
  featured: false,    // shows on home page
  inStock: true
}
```

---

## ✅ Issues Fixed

| Issue | Fix Applied |
|-------|-------------|
| Orders not saved | POST /api/orders saves directly to MongoDB Atlas |
| localStorage usage | Completely removed — cart is in-memory JS array |
| Admin credentials in frontend | Moved to .env file, verified via backend JWT |
| MongoDB localhost fallback | Hard exit if MONGO_URI missing — no fallback |
| ENOENT index.html error | Fixed: `express.static(path.join(__dirname, 'public'))` |
| Frontend-backend not connected | All fetch calls use `/api/*` on same origin |

---

## 🧪 Testing the API

Once server is running, open your browser and test:

```
# Check server is alive
http://localhost:5000/api/health

# View all products
http://localhost:5000/api/products

# View featured products only
http://localhost:5000/api/products?featured=true

# Search products
http://localhost:5000/api/products?search=silk

# Filter by category
http://localhost:5000/api/products?category=Fancy Sarees
```

To test placing an order (use a tool like Postman or Thunder Client):
```json
POST http://localhost:5000/api/orders
Content-Type: application/json

{
  "customer": {
    "name": "Test Customer",
    "phone": "9876543210",
    "address": "123 Test Street, Puttaparthi",
    "pincode": "515134"
  },
  "items": [
    { "name": "Kanjivaram Silk Saree", "price": 2499, "qty": 1, "size": "" }
  ],
  "subtotal": 2499,
  "shipping": 0,
  "total": 2499
}
```

---

## 🔒 Security Notes

- JWT token is stored in **JavaScript memory only** — never in localStorage or cookies
- Admin credentials live in `.env` — add `.env` to `.gitignore` before pushing to GitHub
- All admin API routes require a valid JWT in the Authorization header

---

## 🛠️ Development Mode (auto-restart on file save)

```bash
npm run dev
```

---

Made with ❤️ for Collection Hub, Puttaparthi

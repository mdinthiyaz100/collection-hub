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

# ✂ Smart Tailor — Tailoring Shop Management System

A full-stack production-ready web application for managing a tailoring shop.
Built with **React.js + Node.js + MongoDB**.

---

## 📁 Project Structure

```
smart-tailor/
├── backend/
│   ├── config/
│   │   └── db.js                  # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js      # Register, login, forgot/reset password
│   │   ├── customerController.js  # CRUD customers
│   │   ├── dashboardController.js # Stats & analytics aggregation
│   │   ├── designController.js    # Design catalog + image upload
│   │   ├── invoiceController.js   # PDF invoice generation
│   │   ├── measurementController.js
│   │   ├── orderController.js     # Orders + QR code + public tracking
│   │   ├── productController.js
│   │   └── workerController.js
│   ├── middleware/
│   │   ├── auth.js                # JWT protect middleware
│   │   └── error.js               # Global error handler
│   ├── models/
│   │   ├── Admin.js
│   │   ├── Customer.js
│   │   ├── Design.js
│   │   ├── Measurement.js
│   │   ├── Order.js               # Auto-generates ST-YYYY-NNN IDs
│   │   ├── Product.js
│   │   └── Worker.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── customers.js
│   │   ├── orders.js              # Includes public /track/:orderId
│   │   └── other.js               # Products, Designs, Workers, Dashboard
│   ├── uploads/designs/           # Uploaded design images (auto-created)
│   ├── utils/
│   │   └── seed.js                # Sample data seeder
│   ├── .env.example
│   ├── Dockerfile
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── Modal.jsx
│   │   │   │   ├── ProgressStepper.jsx
│   │   │   │   └── StatusBadge.jsx
│   │   │   └── layout/
│   │   │       └── AdminLayout.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx    # JWT auth state
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   │   ├── Analytics.jsx
│   │   │   │   ├── CreateOrder.jsx
│   │   │   │   ├── CustomerDetail.jsx
│   │   │   │   ├── Customers.jsx
│   │   │   │   ├── Dashboard.jsx
│   │   │   │   ├── Designs.jsx
│   │   │   │   ├── ForgotPassword.jsx
│   │   │   │   ├── Login.jsx
│   │   │   │   ├── OrderDetail.jsx
│   │   │   │   ├── Orders.jsx
│   │   │   │   ├── Products.jsx
│   │   │   │   ├── Register.jsx
│   │   │   │   ├── ResetPassword.jsx
│   │   │   │   └── Workers.jsx
│   │   │   └── public/
│   │   │       └── TrackOrder.jsx # No login required
│   │   ├── utils/
│   │   │   └── api.js             # Axios instance + interceptors
│   │   ├── App.jsx
│   │   ├── index.css              # Tailwind + Google Fonts
│   │   └── index.js
│   ├── .env.example
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   ├── postcss.config.js
│   └── tailwind.config.js
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

---

## 🚀 Quick Start (Local Development)

### Prerequisites
- **Node.js** v18 or higher
- **MongoDB** running locally (or MongoDB Atlas URI)
- **npm** or **yarn**

---

### 1. Clone & Setup

```bash
git clone <your-repo-url>
cd smart-tailor
```

---

### 2. Backend Setup

```bash
cd backend
npm install

# Copy env and edit values
cp .env.example .env
```

Edit `backend/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/smart-tailor
JWT_SECRET=your_super_secret_key_min_32_chars
JWT_EXPIRE=7d
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_gmail_app_password
SHOP_NAME=Smart Tailor
CLIENT_URL=http://localhost:3000
NODE_ENV=development
```

> **Gmail App Password**: Go to Google Account → Security → 2-Step Verification → App Passwords

```bash
# Seed sample data (optional but recommended)
npm run seed

# Start backend
npm run dev
```

Backend runs at: **http://localhost:5000**

---

### 3. Frontend Setup

```bash
cd ../frontend
npm install

# Copy env
cp .env.example .env
```

Edit `frontend/.env`:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

```bash
npm start
```

Frontend runs at: **http://localhost:3000**

---

### 4. Default Login (after seeding)

| Field    | Value         |
|----------|---------------|
| Username | `admin`       |
| Password | `admin123`    |

---

## 🐳 Docker Deployment

### Run everything with Docker Compose

```bash
# From the root smart-tailor/ folder
docker-compose up --build -d
```

| Service   | URL                        |
|-----------|----------------------------|
| Frontend  | http://localhost:3000       |
| Backend   | http://localhost:5000       |
| MongoDB   | mongodb://localhost:27017   |

### Stop containers

```bash
docker-compose down
```

### View logs

```bash
docker-compose logs -f backend
```

---

## 📡 API Documentation

### Base URL: `http://localhost:5000/api`

---

### Auth Routes — `/api/auth`

| Method | Endpoint                        | Auth | Description              |
|--------|---------------------------------|------|--------------------------|
| POST   | `/auth/register`                | ❌   | Register admin           |
| POST   | `/auth/login`                   | ❌   | Login admin              |
| POST   | `/auth/forgot-password`         | ❌   | Send reset email         |
| PUT    | `/auth/reset-password/:token`   | ❌   | Reset password           |
| GET    | `/auth/profile`                 | ✅   | Get admin profile        |

**Login Request:**
```json
{ "username": "admin", "password": "admin123" }
```

**Login Response:**
```json
{
  "success": true,
  "token": "eyJhbGci...",
  "admin": { "id": "...", "username": "admin", "email": "..." }
}
```

---

### Customer Routes — `/api/customers` ✅ Auth required

| Method | Endpoint                                 | Description                    |
|--------|------------------------------------------|--------------------------------|
| GET    | `/customers`                             | Get all (supports `?search=`)  |
| POST   | `/customers`                             | Create customer                |
| GET    | `/customers/:id`                         | Customer + orders + measurements|
| PUT    | `/customers/:id`                         | Update customer                |
| DELETE | `/customers/:id`                         | Delete customer                |
| GET    | `/customers/:id/measurements`            | Get measurements               |
| POST   | `/customers/:id/measurements`            | Add measurement                |
| PUT    | `/customers/measurements/:id`            | Update measurement             |
| DELETE | `/customers/measurements/:id`            | Delete measurement             |

---

### Order Routes — `/api/orders`

| Method | Endpoint                         | Auth | Description                  |
|--------|----------------------------------|------|------------------------------|
| GET    | `/orders/track/:orderId`         | ❌   | **Public** order tracking    |
| GET    | `/orders/invoice/:orderId`       | ❌   | **Public** PDF invoice       |
| GET    | `/orders`                        | ✅   | All orders (`?status=`, `?search=`) |
| POST   | `/orders`                        | ✅   | Create order (auto-gen ID + QR)|
| GET    | `/orders/:id`                    | ✅   | Single order (populated)     |
| PUT    | `/orders/:id`                    | ✅   | Update order                 |
| PUT    | `/orders/:id/status`             | ✅   | Update status only           |
| DELETE | `/orders/:id`                    | ✅   | Delete order                 |

**Create Order Request:**
```json
{
  "customer": "<customerId>",
  "product": "<productId>",
  "design": "<designId>",
  "measurement": "<measurementId>",
  "worker": "<workerId>",
  "price": 1200,
  "advancePaid": 500,
  "deliveryDate": "2026-01-20",
  "notes": "Prefer slim fit"
}
```

**Track Order Response:**
```json
{
  "success": true,
  "data": {
    "orderId": "ST-2026-001",
    "customerName": "Rajesh Kumar",
    "product": "Classic Shirt",
    "orderDate": "2026-01-10T...",
    "deliveryDate": "2026-01-15T...",
    "status": "Stitching",
    "statusHistory": [...]
  }
}
```

---

### Product Routes — `/api/products` ✅ Auth required

| Method | Endpoint          | Description                         |
|--------|-------------------|-------------------------------------|
| GET    | `/products`       | All active (`?category=Shirt`)      |
| POST   | `/products`       | Create                              |
| GET    | `/products/:id`   | Single                              |
| PUT    | `/products/:id`   | Update                              |
| DELETE | `/products/:id`   | Soft delete (isActive: false)       |

---

### Design Routes — `/api/designs` ✅ Auth required

| Method | Endpoint          | Description                              |
|--------|-------------------|------------------------------------------|
| GET    | `/designs`        | All designs (`?category=Shirt Designs`)  |
| POST   | `/designs`        | Upload design (multipart/form-data)      |
| PUT    | `/designs/:id`    | Update design                            |
| DELETE | `/designs/:id`    | Delete design                            |

> Image upload field name: `image`

---

### Worker Routes — `/api/workers` ✅ Auth required

| Method | Endpoint               | Description       |
|--------|------------------------|-------------------|
| GET    | `/workers`             | All workers       |
| POST   | `/workers`             | Add worker        |
| PUT    | `/workers/:id`         | Update worker     |
| DELETE | `/workers/:id`         | Remove worker     |
| GET    | `/workers/:id/orders`  | Worker's orders   |

---

### Dashboard — `/api/dashboard` ✅ Auth required

| Method | Endpoint            | Description                   |
|--------|---------------------|-------------------------------|
| GET    | `/dashboard/stats`  | Full stats for dashboard       |

**Response includes:**
- totalCustomers, totalOrders, pendingOrders, deliveredOrders
- totalRevenue
- dueToday, dueTomorrow, overdueOrders (with populated data)
- monthlyOrders (last 12 months)
- topProducts (top 5 by order count)

---

## 🔐 Authentication

All protected endpoints require a Bearer token in the header:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 📦 Sample Data

After running `npm run seed` in the backend:

**Admin:**
- Username: `admin`
- Password: `admin123`

**Sample Customers:** Rajesh Kumar, Priya Singh, Mohammed Ali

**Sample Products:** Classic Shirt, Designer Kurta, Formal Pant, Sherwani Premium, Silk Blouse

---

## 🌐 Order ID Format

Orders are automatically assigned IDs in the format:

```
ST-YYYY-NNN
```

Examples: `ST-2026-001`, `ST-2026-042`, `ST-2027-001`

---

## 📱 Customer Tracking (No Login)

Customers can track orders at:

```
http://localhost:3000/track
http://localhost:3000/track/ST-2026-001
```

Or by scanning the QR code on the invoice.

---

## 🖨 Invoice PDF

Access the printable PDF invoice at:

```
http://localhost:5000/api/orders/invoice/ST-2026-001
```

Contains: Shop name, Order ID, Customer details, Product, Measurements, Price, QR code.

---

## ☁️ Production Deployment (VPS / Cloud)

### Environment Changes

**Backend `.env`:**
```env
NODE_ENV=production
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/smart-tailor
CLIENT_URL=https://yourdomain.com
JWT_SECRET=<long-random-string-min-64-chars>
```

**Frontend `.env`:**
```env
REACT_APP_API_URL=https://api.yourdomain.com/api
```

### Deploy with PM2 (Backend)

```bash
npm install -g pm2
cd backend
pm2 start server.js --name smart-tailor-api
pm2 save
pm2 startup
```

### Nginx Reverse Proxy

```nginx
# /etc/nginx/sites-available/smart-tailor
server {
    listen 80;
    server_name yourdomain.com;

    # Frontend (React build)
    location / {
        root /var/www/smart-tailor-frontend/build;
        try_files $uri /index.html;
    }

    # API proxy
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # Uploaded images
    location /uploads {
        proxy_pass http://localhost:5000;
    }
}
```

### MongoDB Atlas (Free Cloud DB)

1. Go to https://cloud.mongodb.com
2. Create a free cluster
3. Get your connection string
4. Replace `MONGODB_URI` in backend `.env`

---

## 🛠 Tech Stack

| Layer        | Technology                          |
|--------------|-------------------------------------|
| Frontend     | React 18, React Router 6, Tailwind CSS |
| State Mgmt   | React Context + Local Storage       |
| Charts       | Recharts                            |
| HTTP Client  | Axios                               |
| Backend      | Node.js, Express.js                 |
| Database     | MongoDB + Mongoose                  |
| Auth         | JWT (jsonwebtoken)                  |
| PDF          | PDFKit                              |
| QR Code      | qrcode                              |
| File Upload  | Multer                              |
| Email        | Nodemailer                          |
| Container    | Docker + Docker Compose             |

---

## 📋 Feature Checklist

- [x] Admin register / login / forgot & reset password
- [x] JWT authentication
- [x] Customer CRUD + search
- [x] Measurement management per customer
- [x] Product catalog with categories
- [x] Design catalog with image uploads
- [x] Order management with auto-generated IDs (ST-YYYY-NNN)
- [x] QR code per order
- [x] Public order tracking (no login)
- [x] Visual progress stepper
- [x] PDF invoice generation with QR code
- [x] Worker management + order assignment
- [x] Dashboard with stats & delivery alerts
- [x] Overdue / Due Today / Due Tomorrow alerts
- [x] Analytics with charts (revenue, orders, top products)
- [x] Responsive design
- [x] Docker Compose setup
- [x] Seed script with sample data

---

## 🆘 Troubleshooting

| Problem | Solution |
|---------|----------|
| MongoDB connection refused | Make sure MongoDB is running: `mongod` |
| Port 5000 already in use | `lsof -ti:5000 \| xargs kill` |
| CORS errors | Check `CLIENT_URL` in backend `.env` |
| JWT expired errors | Clear `localStorage` and login again |
| Image upload fails | Check `backend/uploads/designs/` exists and is writable |
| Email not sending | Use Gmail App Password, not your main password |

---

*Built with ❤️ for tailoring shop owners*

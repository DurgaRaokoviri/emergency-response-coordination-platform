# 🚨 Emergency Response Coordination Platform (ERCP)

Full-stack real-time emergency response system. Citizens report emergencies, admins assign responders, responders resolve them — all connected via live Socket.io updates.

## ✅ Features

### 3 Roles
| Feature | 🏠 Citizen | 🚒 Responder | 🛡️ Admin |
|---------|-----------|-------------|---------|
| Report Emergency | ✅ | ❌ | ✅ |
| View Own Reports | ✅ | ❌ | ✅ |
| View All Pending | ❌ | ✅ | ✅ |
| Accept/Resolve | ❌ | ✅ | ✅ |
| Assign Responders | ❌ | ❌ | ✅ |
| Analytics Dashboard | ❌ | ❌ | ✅ |
| Manage Users | ❌ | ❌ | ✅ |

### Real-Time (Socket.io)
- New emergency → broadcast to all online users
- Assignment → instant notification to assigned responder
- Status update → live in all dashboards
- Online user count in header

---

## 🛠 Tech Stack
| Layer | Technology |
|-------|-----------|
| Frontend | React.js (JS), Tailwind CSS, React Router v6, Vite |
| Backend | Node.js, Express.js, MVC pattern |
| Database | MySQL 8+, Sequelize ORM |
| Real-Time | Socket.io v4 |
| Auth | JWT (30d), bcryptjs (12 rounds) |
| Validation | express-validator |

---

## ⚙️ Setup & Run

### 1. Create MySQL database
```bash
mysql -u root -p
CREATE DATABASE ercp_db;
EXIT;
```

### 2. Configure backend environment
```bash
cd backend
cp .env.example .env
# Edit .env — set DB_PASSWORD to your MySQL root password
```

### 3. Install dependencies
```bash
# Terminal 1
cd backend && npm install

# Terminal 2
cd frontend && npm install
```

### 4. Start both servers

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
```
Wait for:
```
✅ MySQL Connected via Sequelize
✅ Database synchronized
🚀 ERCP Server running on port 5000
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
```
Open **http://localhost:5173**

---

## 🔑 Test Accounts

| Role | Email | Password |
|------|-------|----------|
| 🛡️ Admin | admin@ercp.com | admin123 |
| 🚒 Responder | responder@ercp.com | resp123 |
| 🏠 Citizen | citizen@ercp.com | cit123 |

> The Login page shows these credentials as a hint.

---

## 📡 API Reference

**Base URL:** `http://localhost:5000/api`
All protected routes require: `Authorization: Bearer <token>`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/auth/register` | Public | Register (citizen/responder/admin) |
| POST | `/auth/login` | Public | Login, get JWT |
| GET | `/auth/me` | Private | Current user |
| GET | `/emergencies` | Private | Role-filtered list |
| POST | `/emergencies` | Citizen/Admin | Create emergency |
| GET | `/emergencies/:id` | Private | Single emergency |
| PUT | `/emergencies/:id` | Owner/Admin | Update details |
| PUT | `/emergencies/:id/status` | Responder/Admin | Update status |
| DELETE | `/emergencies/:id` | Owner/Admin | Delete |
| GET | `/responders` | Admin | All responders |
| POST | `/responders/assign` | Admin | Assign to emergency |
| GET | `/responders/my-emergencies` | Responder | My assigned list |
| PUT | `/responders/availability` | Responder | Toggle on/off duty |
| GET | `/admin/stats` | Admin | Dashboard statistics |
| GET | `/admin/users` | Admin | All users |

---

## 🚀 Deployment

### Backend → Render
- Build: `npm install`
- Start: `node server.js`
- Add all env variables from `.env.example`
- Set `NODE_ENV=production`

### Frontend → Vercel
- Add env: `VITE_API_URL=https://your-backend.onrender.com`
- Update backend `.env`: `FRONTEND_URL=https://your-app.vercel.app`

---

## 📁 Project Structure

```
ercp/
├── backend/
│   ├── config/db.js
│   ├── controllers/        (auth, emergency, responder, admin)
│   ├── middleware/         (auth, error, validation)
│   ├── models/             (User, EmergencyRequest, ResponderAssignment + associations)
│   ├── routes/             (auth, emergency, responder, admin)
│   ├── socket/index.js
│   ├── server.js
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/     (MainLayout, EmergencyCard, StatsCard, StatusBadge)
│   │   ├── context/        (AuthContext, SocketContext)
│   │   ├── pages/          (Landing, Login, Register, 3 Dashboards, Form, Details, 404)
│   │   └── services/api.js
│   ├── tailwind.config.js
│   └── .env.example
├── ERCP_Postman_Collection.json
├── SETUP_GUIDE.md
└── README.md
```

---

## 👨‍💻 Author
**Durga Rao Koviri** · durgaraokoviri23@gmail.com

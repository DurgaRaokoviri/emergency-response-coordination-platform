# ⚡ Quick Setup Guide — ERCP

## Step 1: Copy environment file
```bash
cd ercp/backend
cp .env.example .env
```
Open `backend/.env` and set your MySQL password:
```
DB_PASSWORD=your_actual_mysql_password
```
*(Leave blank if MySQL root has no password: `DB_PASSWORD=`)*

## Step 2: Create MySQL database
```bash
mysql -u root -p
```
```sql
CREATE DATABASE ercp_db;
EXIT;
```

## Step 3: Install dependencies
```bash
# In one terminal:
cd ercp/backend
npm install

# In another terminal:
cd ercp/frontend
npm install
```

## Step 4: Start the app

**Terminal 1 — Backend:**
```bash
cd ercp/backend
npm run dev
```
Wait until you see:
```
✅ MySQL Connected via Sequelize
✅ Database synchronized
🚀 ERCP Server running on port 5000
```

**Terminal 2 — Frontend:**
```bash
cd ercp/frontend
npm run dev
```
Wait until you see:
```
➜  Local:   http://localhost:5173/
```

## Step 5: Open browser
Go to **http://localhost:5173**

---

## 🔑 Login with these accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@ercp.com | admin123 |
| Responder | responder@ercp.com | resp123 |
| Citizen | citizen@ercp.com | cit123 |

> Or register a new account from the Register page.

---

## ❓ Troubleshooting

**"Access denied for user 'root'"**
→ Your MySQL password is wrong. Update `DB_PASSWORD` in `backend/.env`

**"Unknown database 'ercp_db'"**
→ Run: `mysql -u root -p -e "CREATE DATABASE ercp_db;"`

**Frontend can't reach backend**
→ Make sure backend is running on port 5000. Check `frontend/.env` has `VITE_API_URL=http://localhost:5000`

**Reports not showing after restart**
→ This bug is fixed in v2. Make sure you're using this updated version.

**Login fails with correct password**
→ This bug is fixed in v2. The `normalizeEmail()` issue has been removed.

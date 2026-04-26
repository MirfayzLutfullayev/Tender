# 🏛️ TenderTrack

> **Davlat xaridlarini shaffof qilish va sotib olishni soddalashtirish uchun AI platforma.**
> Buyurtmachi bitta umumiy so'rov yuboradi — AI mos sotuvchilarni avtomatik tanlab broadcast qiladi. Korrupsiya xavfi, narx anomaliyasi va manfaatlar to'qnashuvi real vaqtda kuzatiladi.

---

## ✨ Asosiy imkoniyatlar

- 🤖 **OpenAI Smart so'rov** — `gpt-4o-mini` + `text-embedding-3-small` orqali sotuvchilarni avtomatik tanlash
- 📡 **Broadcast model** — bitta so'rov bir vaqtda barcha mos sotuvchilarga jo'natiladi
- ⚡ **Live tracking** — sotuvchilar javobi 3 soniyalik polling bilan kuzatib boriladi
- 🚨 **AI monitoring** — narx anomaliyasi, manfaatlar to'qnashuvi, cheklovchi shartlar avto-aniqlanadi
- 👥 **4 ta rol** — admin / buyurtmachi / sotuvchi / nazorat organi
- 📊 **Professional dashboard** — KPI tile'lar, charts (Recharts), jadvalli ko'rinish
- 🔐 **JWT auth** — refresh token bilan, role-based access

## 🛠️ Texnologiyalar

| Qatlam   | Stack |
| -------- | ----- |
| Frontend | React 18, Recharts, Lucide Icons, Axios |
| Backend  | Django 5.2 + DRF + SimpleJWT |
| DB       | PostgreSQL 16 |
| AI       | OpenAI Python SDK (chat + embeddings) |
| Style    | Inline + design tokens (light theme) |

## 📦 Tuzilma

```
tender_track/
├── backend/                  # Django + DRF + OpenAI
│   ├── tendertrack/          # Settings, urls, wsgi
│   ├── users/                # User (rol bilan), Organization, JWT
│   ├── vendors/              # VendorProfile + Product + Review + History
│   ├── contracts/            # Contract + Milestone + Document
│   ├── procurement/          # ProcurementRequest + RequestResponse + AIAlert
│   ├── ai_services/          # OpenAI client, matching, analysis
│   ├── manage.py
│   ├── requirements.txt
│   └── .env.example
└── frontend/                 # React 18 (CRA)
    ├── public/
    ├── src/
    │   ├── App.jsx           # Sidebar layout, role-based routing
    │   ├── LoginPage.jsx     # Split panel login
    │   ├── theme/colors.js   # Design tokens
    │   ├── components/       # Sidebar, Header, KPI, Card, Badge
    │   ├── pages/
    │   │   ├── DashboardPage.jsx       # Asosiy sahifa (KPI + chartlar)
    │   │   ├── ProfilePage.jsx          # Buyer/Seller variantlari
    │   │   ├── VendorsPage.jsx          # Sotuvchilar reestri
    │   │   ├── ContractsPage.jsx        # Shartnomalar trackeri
    │   │   ├── AIPage.jsx               # Smart so'rov + monitoring
    │   │   └── IncomingRequestsPage.jsx # Sotuvchi uchun kiruvchi so'rovlar
    │   ├── data/menu.js      # Role-based navigatsiya
    │   ├── styles/table.js
    │   └── utils/
    │       ├── api.js        # Axios + JWT interceptor
    │       └── auth.js
    └── package.json
```

---

## 🚀 Lokal ishga tushirish

### 1. PostgreSQL bazasi tayyorlash

```sql
CREATE DATABASE customs_db ENCODING 'UTF8';
```

### 2. Backend

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt

copy .env.example .env
# .env faylini ochib, OPENAI_API_KEY va DB ma'lumotlarini sozlang

python manage.py makemigrations users vendors contracts procurement
python manage.py migrate
python manage.py seed     # demo ma'lumotlar
python manage.py runserver 8000
```

### 3. Frontend

```powershell
cd frontend
npm install
npm start                  # http://localhost:3000
```

---

## 🔑 Demo akkauntlar

| Login | Parol | Rol |
| ----- | ----- | --- |
| `admin`    | `admin123` | Administrator |
| `buyurtma` | `demo123`  | Buyurtmachi (Sog'liqni saqlash vazirligi) |
| `sotuvchi` | `demo123`  | Sotuvchi (BuildPro MChJ) |
| `nazorat`  | `demo123`  | Nazorat organi |

---

## 📡 API endpoints (asosiylari)

```
POST  /api/auth/login/                          # JWT token
GET   /api/auth/users/me/                       # Joriy foydalanuvchi
GET   /api/vendors/                             # Sotuvchilar (filter, search, sort)
POST  /api/vendors/register/                    # Yangi sotuvchi
GET   /api/contracts/                           # Shartnomalar
POST  /api/procurement/requests/                # Yangi so'rov + AI broadcast
POST  /api/procurement/requests/{id}/award/     # G'olibni tanlash
POST  /api/procurement/responses/{id}/accept/   # Sotuvchi qabul qildi
POST  /api/procurement/responses/{id}/decline/  # Sotuvchi rad etdi
POST  /api/ai/match-vendors/                    # AI auto-match
POST  /api/ai/analyze-price/                    # Narx anomaliyasi
POST  /api/ai/check-conflict/                   # Manfaatlar to'qnashuvi
GET   /api/ai/health/                           # OpenAI mavjudligi
```

---

## 🤖 AI mantiqi qanday ishlaydi

1. Sotuvchi profillari uchun **embedding'lar** (`text-embedding-3-small`) hisoblanadi va `VendorProfile.embedding` da cache qilinadi.
2. So'rov tavsifi uchun embedding olinadi, **cosine similarity** bo'yicha saralanadi.
3. Tanlangan vendorlar uchun **GPT-4o-mini** har biriga mos kelish sababini izohlab beradi.
4. **Fallback:** API kalit yo'q bo'lsa, kalit so'zlar bo'yicha mantiqiy skoring (frontend va backend bir xil).

---

## 🔒 Xavfsizlik

- `.env` fayli **hech qachon git'ga commit qilinmaydi** (`.gitignore` da)
- JWT access token 12 soat, refresh 7 kun
- Bcrypt parol hashing (Django default)
- CORS faqat ruxsat berilgan domain'lar uchun
- Sotuvchi faqat o'ziga jo'natilgan so'rovlarni ko'radi (queryset filter)

---

## 📝 Litsenziya

MIT License

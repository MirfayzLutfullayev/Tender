# TenderTrack — Backend (Django + DRF + PostgreSQL + OpenAI)

Davlat xaridlari shaffofligi platformasining backend qismi.

## Texnologiyalar

- **Django 5.1** + **Django REST Framework**
- **PostgreSQL** — asosiy ma'lumotlar bazasi
- **JWT** (`djangorestframework-simplejwt`) — autentifikatsiya
- **OpenAI** (`gpt-4o-mini` + `text-embedding-3-small`) — sotuvchilarni avto-tanlash, narx anomaliyasi tahlili, tender shartlari tahlili, manfaatlar to'qnashuvini aniqlash
- **CORS** — frontend (`localhost:3000`) bilan ulanish

---

## 🚀 Tezkor ishga tushirish

### 1. PostgreSQL'ni tayyorlash

```bash
# Windows uchun PostgreSQL'ni rasmiy saytdan o'rnating: https://postgresql.org/download/windows
# Yoki docker bilan:
docker run --name tender-pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=tendertrack -p 5432:5432 -d postgres:16
```

### 2. Virtual muhit va paketlar

```powershell
cd D:\Loyihalar\tender_track\backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### 3. Sozlash (.env)

```powershell
copy .env.example .env
# .env ni ochib OPENAI_API_KEY ni qo'ying
notepad .env
```

### 4. Migratsiya va demo ma'lumotlar

```powershell
python manage.py makemigrations users vendors contracts procurement ai_services
python manage.py migrate
python manage.py seed
python manage.py createsuperuser   # admin paneli uchun (ixtiyoriy)
```

### 5. Server ishga tushirish

```powershell
python manage.py runserver 8000
```

API endi `http://localhost:8000/api/` da, admin paneli `http://localhost:8000/admin/` da.

---

## 📡 API endpoints

### Auth (`/api/auth/`)
| Method | URL                   | Tavsif                          |
| ------ | --------------------- | ------------------------------- |
| POST   | `/login/`              | JWT access + refresh tokenlar    |
| POST   | `/refresh/`            | Access tokenni yangilash         |
| POST   | `/register/`           | Yangi foydalanuvchi              |
| GET    | `/users/me/`           | Joriy foydalanuvchi              |
| GET    | `/users/`              | Foydalanuvchilar ro'yxati        |
| GET    | `/organizations/`      | Tashkilotlar ro'yxati            |

### Sotuvchilar (`/api/vendors/`)
| Method | URL                | Tavsif                                         |
| ------ | ------------------ | ---------------------------------------------- |
| GET    | `/`                 | Reestr (filter: `sector`, search, ordering)    |
| GET    | `/{id}/`            | Bitta sotuvchi (tovarlar + sharhlar + tarix)   |
| POST   | `/register/`        | Yangi sotuvchini ro'yxatdan o'tkazish          |
| GET    | `/{id}/products/`   | Faqat tovar/xizmatlar                          |
| GET    | `/{id}/reviews/`    | Sharhlar                                        |
| GET    | `/{id}/history/`    | Tarix                                           |

### Shartnomalar (`/api/contracts/`)
| Method | URL                  | Tavsif                              |
| ------ | -------------------- | ----------------------------------- |
| GET    | `/`                   | Ro'yxat (filter: `stage`, `delayed`) |
| GET    | `/{id}/`              | To'liq ko'rinish                    |
| POST   | `/`                   | Yangi shartnoma                     |
| GET    | `/{id}/milestones/`   | Vaqt o'qi                            |
| POST   | `/{id}/documents/`    | Hujjat yuklash (multipart)           |

### Xarid so'rovlari (`/api/procurement/`)
| Method | URL                            | Tavsif                                        |
| ------ | ------------------------------ | --------------------------------------------- |
| POST   | `/requests/`                    | Yangi so'rov + AI auto-broadcast              |
| GET    | `/requests/`                    | O'z so'rovlari                                 |
| GET    | `/requests/{id}/`               | Tafsilot + javoblar                            |
| POST   | `/requests/{id}/broadcast/`     | Mavjud loyiha so'rovini sotuvchilarga jo'natish |
| POST   | `/requests/{id}/award/`         | G'olibni e'lon qilish (`response_id`)         |
| POST   | `/responses/{id}/accept/`       | Sotuvchi qabul qildi                           |
| POST   | `/responses/{id}/decline/`      | Sotuvchi rad etdi                              |
| GET    | `/alerts/`                      | AI ogohlantirishlar                            |

### AI (`/api/ai/`) — to'g'ridan-to'g'ri AI chaqiruvlari
| Method | URL                  | Tavsif                                     |
| ------ | -------------------- | ------------------------------------------ |
| GET    | `/health/`            | OpenAI mavjudligini tekshirish             |
| POST   | `/match-vendors/`     | Tovar tavsifi → mos sotuvchilar (saqlamasdan) |
| POST   | `/analyze-price/`     | Narx anomaliyasi (z-score)                  |
| POST   | `/analyze-terms/`     | Tender shartlarini cheklovchimi tahlili     |
| POST   | `/check-conflict/`    | Manfaatlar to'qnashuvini aniqlash           |

---

## 💡 OpenAI integratsiyasi qanday ishlaydi

### Sotuvchilarni avto-tanlash ([ai_services/matching.py](ai_services/matching.py))

1. Sotuvchi profillari uchun **embedding'lar** (`text-embedding-3-small`) tayyorlanadi va `VendorProfile.embedding` JSON ustunida cache qilinadi (faqat profil o'zgarganda yangilanadi).
2. So'rov tavsifi uchun embedding olinadi.
3. **Cosine similarity** bo'yicha saralanadi.
4. Tanlangan sotuvchilar uchun **GPT-4o-mini** tomonidan har biri uchun mos kelish sababi tushuntirib beriladi (JSON formatda).
5. **Fallback:** API kalit yoki kutubxona bo'lmasa, frontend bilan bir xil kalit so'zlar mantiqi ishlatiladi.

### Anomaliya tahlili ([ai_services/analysis.py](ai_services/analysis.py))

- Narx: statistik z-score + 20% threshold
- Tender shartlari: GPT-4o-mini matnni tahlil qilib `is_restrictive` qaytaradi
- Manfaatlar to'qnashuvi: GPT familiya/ism o'xshashligini va boshqa signallarni baholaydi

---

## 🗂️ Tuzilma

```
backend/
├── manage.py
├── requirements.txt
├── .env.example
├── tendertrack/             # Django settings
│   ├── settings.py           # PostgreSQL, JWT, CORS, OpenAI
│   ├── urls.py
│   └── wsgi.py
├── users/                    # User (rol bilan), Organization, JWT
│   ├── models.py
│   ├── serializers.py
│   ├── views.py             # Login, Register, UserViewSet, OrgViewSet
│   ├── urls.py
│   └── management/commands/seed.py    # Demo ma'lumotlar
├── vendors/                  # Sotuvchi reestri
│   ├── models.py            # VendorProfile + Product + Review + History
│   └── views.py             # CRUD + filter + ro'yxatdan o'tkazish
├── contracts/                # Shartnomalar
│   ├── models.py            # Contract + Milestone + Document
│   └── views.py
├── procurement/              # Xarid so'rovlari
│   ├── models.py            # ProcurementRequest + RequestResponse + AIAlert
│   └── views.py             # Broadcast + award + accept/decline
└── ai_services/              # OpenAI qatlami
    ├── openai_client.py     # Client wrapper, embedding, cosine
    ├── matching.py          # Sotuvchilarni avto-tanlash
    ├── analysis.py          # Narx/shart/konflikt tahlili
    └── views.py             # Standalone AI endpoints
```

---

## 🧪 Tezkor sinov (curl)

```bash
# 1. Login
TOKEN=$(curl -s -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"username":"buyurtma","password":"demo123"}' | jq -r .access)

# 2. Sotuvchilar ro'yxati
curl http://localhost:8000/api/vendors/ -H "Authorization: Bearer $TOKEN"

# 3. AI auto-match (so'rovni saqlamasdan)
curl -X POST http://localhost:8000/api/ai/match-vendors/ \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"product_name":"MRT apparati","description":"1.5 Tesla, ISO sertifikatli, o'rnatish bilan","top_n":5}'

# 4. Yangi so'rov (avto-broadcast bilan)
curl -X POST http://localhost:8000/api/procurement/requests/ \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{
    "product_name":"MRT apparati 1.5 Tesla",
    "description":"Toshkent 7-poliklinika uchun",
    "qty":1, "unit":"dona",
    "budget_min":"10000000000", "budget_max":"15000000000",
    "deadline":"2026-09-15",
    "delivery_address":"Toshkent sh., Mirobod, A. Navoiy 12",
    "contact_name":"A. Karimov", "contact_phone":"+998901234567"
  }'
```

---

## 🔐 Xavfsizlik (production uchun)

- `SECRET_KEY` ni `secrets.token_urlsafe(50)` orqali yangilang
- `DEBUG=False`, `ALLOWED_HOSTS` ni to'g'rilang
- `OPENAI_API_KEY` ni hech qachon git'ga commit qilmang
- `gunicorn` + `nginx` orqali deploy
- HTTPS majburiy (`SECURE_SSL_REDIRECT=True`)

---

## 🐛 Muammolar

**`psycopg2` o'rnatilmasa Windows'da:**
```powershell
pip install psycopg2-binary
```

**OpenAI kaliti yo'q bo'lsa:** AI funksiyalari avtomatik fallback rejimiga o'tadi (kalit so'zlar bo'yicha). `/api/ai/health/` endpoint orqali holatni tekshiring.

**Frontend ulanishi:** `.env` da `CORS_ALLOWED_ORIGINS` ga frontend URL'ini qo'shing.

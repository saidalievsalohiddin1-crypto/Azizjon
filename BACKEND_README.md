## Barber sayt backend'i (Express + SQLite)

Bu fayl sizga saytni sotayotganda backend haqida qisqacha ma'lumot berish uchun.

### Texnologiyalar

- Node.js + Express
- SQLite (bitta `database.sqlite` faylda ma'lumotlar saqlanadi)
- REST API (`/api/...` endpointlar)

### Ishga tushirish

1. Terminalda loyihangiz papkasiga kiring:

```bash
cd react
```

2. Kerakli paketlarni o'rnating:

```bash
npm install
```

3. Backend serverni ishga tushiring:

```bash
npm run server
```

4. Frontend (Vite) ni alohida terminalda ishga tushiring:

```bash
npm run dev
```

### Asosiy API endpointlar

- **Sog'liqni tekshirish**
  - `GET /api/health`

- **Navbatlar (bookings)**
  - `GET /api/bookings?date=YYYY-MM-DD` — ma'lum sana uchun barcha navbatlar
  - `POST /api/bookings` — yangi navbat qo'shish  
    - Body: `{ date, time, name, phone, service, duration }`
  - `DELETE /api/bookings/:id` — navbatni o'chirish

- **Mijoz xabarlari (messages)**
  - `GET /api/messages` — barcha xabarlar
  - `POST /api/messages` — xabar saqlash  
    - Body: `{ name, phone?, text }`

- **Qarz to'lash so'rovlari (debts)**
  - `GET /api/debts` — barcha yozuvlar
  - `POST /api/debts` — yangi yozuv qo'shish  
    - Body: `{ firstName, lastName, phone, telegram?, message?, hasImage? }`

Frontend hozircha `localStorage` bilan ishlaydi, lekin xohlasangiz keyin shu API'ga ulab chiqish mumkin (Admin sahifasi uchun ham, mijoz xabarlari uchun ham).


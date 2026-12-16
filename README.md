# Personal Link Hub

LinkTree o‘rnini bosadigan tezkor, zamonaviy, mobile-first **Personal Link Hub** veb-ilovasi.  
Hech qanday og‘ir build tizimisiz (zero-build ES Modules) to‘g‘ridan-to‘g‘ri statik hostingda ishlaydi, shuningdek xohishga ko‘ra **Node.js + Express + MongoDB** backend bilan ham kengaytirilgan.

---

## Loyiha tuzilmasi

```text
Link Hub/
├── index.html                  # Asosiy HTML5 sahifa, SEO va Open Graph teglari, FOUC-siz mavzu skripti
├── package.json                # Ixtiyoriy Node.js + Express + Mongoose konfiguratsiyasi
├── .env.example                # Muhit o‘zgaruvchilari namunasi (PORT, MONGODB_URI, ADMIN_TOKEN)
├── start-local.ps1             # Windows uchun tezkor nol-qaramlik PowerShell HTTP serveri
├── public/
│   ├── avatar.svg              # Namunaviy profil rasmi
│   ├── favicon.svg             # Sayt ikonkasi
│   └── og-preview.svg          # Ijtimoiy tarmoqlarda ulashish uchun OG rasm
├── src/
│   ├── app.js                  # Ilovani ishga tushirish va holatni boshqarish
│   ├── data/
│   │   └── links.json          # Barcha profil ma’lumotlari va havolalar konfiguratsiyasi
│   ├── styles/
│   │   ├── tokens.css          # Yorug‘/qorong‘i rejim ranglari va dizayn tokenlari
│   │   └── main.css            # Mobile-first uslublar, animatsiya, fokus va Toast
│   ├── utils/
│   │   ├── configLoader.js     # src/data/links.json dan ma’lumot yuklash (404 xatosiz)
│   │   ├── icons.js            # Yengil inline SVG ikonkalar to‘plami
│   │   └── tiltPhysics.js      # Inersiyali 3D Tilt va kursor spotlight fizikasi
│   └── components/
│       ├── ProfileHeader.js    # Shisha profil kartasi, jonli mahalliy vaqt, fallback avatar
│       ├── SocialRow.js        # Brend rangli Bento ijtimoiy tarmoq katakchalari
│       ├── CategoryFilter.js   # Toifalar bo‘yicha filtrlash va klaviatura navigatsiyasi
│       ├── LinkCard.js         # Bento panjara kartalari, mini-vizuallar va 3D Tilt
│       ├── ThemeToggle.js      # Tizim / Yorug‘ / Qorong‘i rejim almashtirgichi
│       ├── ShareButton.js      # Bir bosishda havolani nusxalash tugmasi
│       └── Toast.js            # Nusxalanganda chiquvchi bildirishnoma
└── server/                     # Ixtiyoriy Node.js + MongoDB backend
    ├── server.js               # Express server (statik fayllar + /api/hub)
    ├── models/HubProfile.js    # Mongoose ma’lumotlar modeli
    ├── routes/hubRoutes.js     # GET /api/hub, PUT /api/hub, GET /api/health
    └── seed.js                 # links.json ni MongoDB bazasiga yuklash skripti
```

---

## 1. Loyihani ishga tushirish

### Variant A: Statik rejim (Node.js siz — eng tezkor usul)

ES modullar (`type="module"`) va `fetch()` brauzerda to‘g‘ri ishlashi uchun loyihani mahalliy HTTP server orqali oching:

- **Windows PowerShell orqali (qo‘shimcha dastursiz):**
  ```powershell
  powershell -ExecutionPolicy Bypass -File .\start-local.ps1
  ```
  So‘ng brauzerda `http://localhost:4173` manzilini oching.

- **Yoki VS Code Live Server / Python / npx orqali:**
  ```bash
  npx serve .
  # yoki
  python -m http.server 4173
  ```

### Variant B: Node.js + Express + MongoDB rejimi

1. Muhit faylini yarating:
   ```bash
   cp .env.example .env
   ```
   Agar MongoDB ulanish manzili bo‘lmasa, `.env` ichidagi `MONGODB_URI` ni bo‘sh qoldiring — server avtomatik ravishda `src/data/links.json` dan foydalanadi.

2. Kutubxonalarni o‘rnating:
   ```bash
   npm install
   ```

3. (Ixtiyoriy) MongoDB bazasini namunaviy ma’lumotlar bilan to‘ldiring:
   ```bash
   npm run seed
   ```

4. Serverni ishga tushiring:
   ```bash
   npm start
   ```
   Brauzerda `http://localhost:3000` manzilini oching.

---

## 2. Havolalar va profilni tahrirlash

Kodga tegmasdan barcha ma’lumotlarni **`src/data/links.json`** fayli orqali boshqarishingiz mumkin:

- **`profile`**: `name`, `initials`, `avatarUrl` (bo‘sh qoldirilsa yoki rasm yuklanmasa `initials` fallback ko‘rinadi), `headline`, `bio`, `location`, `availability` (`active` va `label`).
- **`socials`**: yuqoridagi tezkor ijtimoiy tarmoq ikonkalar qatori.
- **`categories`**: filtr tugmalari (`all`, `featured`, `projects`, `content`, `contact` yoki o‘zingiz istagan toifalar).
- **`links`**: har bir havola uchun:
  - `title`: karta sarlavhasi
  - `description`: qisqa izoh
  - `url`: manzil (tashqi havolalar avtomatik `target="_blank" rel="noopener noreferrer"` bilan ochiladi)
  - `icon`: `src/utils/icons.js` dagi ikonka nomi (`globe`, `code`, `layers`, `book`, `briefcase`, `calendar`, `telegram`, `github`, `mail`, va h.k.)
  - `category`: qaysi filtr toifasiga tegishliligi
  - `section`: `"Barchasi"` ko‘rinishida guruhlash sarlavhasi
  - `featured`: `true` bo‘lsa karta ajratib ko‘rsatiladi
  - `tag`: ixtiyoriy kichik yorliq (masalan, `"Tavsiya"`, `"PDF"`)
  - `enabled`: `false` qilib qo‘ysangiz havola o‘chirilmasdan vaqtincha yashiriladi
- **`seo`**: sahifa sarlavhasi, tavsifi va Open Graph rasm manzili.

---

## 3. Deploy qilish (Internetga chiqarish)

### Statik hosting (Bepul va bir daqiqada)
Loyiha build bosqichini talab qilmaydi, shu sababli quyidagilarga to‘g‘ridan-to‘g‘ri yuklashingiz mumkin:
- **Vercel / Netlify / Cloudflare Pages**: GitHub repozitoriyani ulang, Build Command ni bo‘sh qoldiring, Output Directory sifatida `.` (root) ko‘rsating.
- **GitHub Pages**: Repository **Settings → Pages → Deploy from a branch (`main` / root)**.

### Full-Stack (Node.js + MongoDB)
- **Render / Railway / Fly.io / VPS**:
  - Start Command: `npm start`
  - Environment Variables: `PORT`, `MONGODB_URI`, (ixtiyoriy) `ADMIN_TOKEN`
  - Deploydan keyin `npm run seed` orqali boshlang‘ich ma’lumotlarni MongoDB ga yuklang.

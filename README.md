# MTR Smart Learning

แอปพลิเคชัน Windows (Electron + React) แบบ **Shell Architecture** สำหรับ Smart TV รองรับการฝัง (Embed) React App ลูกหลายตัวไว้ใน Shell หลัก

## คุณสมบัติ

- **Shell Architecture**: Shell หลัก (Header + Sidebar + Content) รองรับการฝัง Child App แบบ iframe หรือ component
- **Smart TV**: ออกแบบสำหรับความละเอียด 1920×1080 (Full HD) และ 3840×2160 (4K)
- **Tailwind CSS**: ใช้จัดการ Styling และมี utility classes สำหรับ TV (`tv-sm`, `tv-base`, `tv-lg`, `tv-xl`, `tv-2xl`, `tv-3xl`)
- **Electron**: รันเป็น Windows Desktop App

## โครงสร้างโปรเจกต์

```
mtr-spa/
├── electron/
│   ├── main.ts          # จุดเข้า Electron, กำหนดขนาดหน้าต่าง (Smart TV)
│   └── preload.ts       # Preload script สำหรับ renderer
├── src/
│   ├── shell/           # Shell Architecture
│   │   ├── ShellLayout.tsx   # Layout หลัก: Header + Sidebar + Content
│   │   ├── ShellHeader.tsx
│   │   ├── ShellSidebar.tsx
│   │   └── ChildAppSlot.tsx  # Slot สำหรับฝัง Child App (iframe/component)
│   ├── config/
│   │   └── shellConfig.ts    # กำหนด Child Apps ที่จะฝัง
│   ├── pages/
│   │   └── Home.tsx
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css        # Tailwind + Smart TV base styles
├── index.html
├── vite.config.ts
├── tailwind.config.js
└── package.json
```

## การเพิ่ม Child App (แอปลูก)

แก้ไข `src/config/shellConfig.ts` และเพิ่มรายการใน `childApps`:

### แบบ iframe (แอปภายนอก เช่น แอป React แยกที่รันบน URL)

```ts
{
  id: 'my-child-app',
  title: 'ชื่อแอป',
  routePath: '/app/my-child',
  source: 'http://localhost:5174',  // URL ของแอปลูก
  embedMode: 'iframe',
}
```

### แบบ component (component ภายใน Shell)

```ts
{
  id: 'inline-app',
  title: 'แอป In-Shell',
  routePath: '/app/inline',
  source: 'InlineChildApp',  // คีย์สำหรับ resolve component
  embedMode: 'component',
}
```

จากนั้น Sidebar จะมีลิงก์ไปยังแอปลูกโดยอัตโนมัติ

## การติดตั้งและรัน

```bash
npm install
npm run dev
```

### โหมด MySQL (Database)

เมื่อต้องการใช้ MySQL แทน localStorage:

1. **สร้าง Database** – รัน schema ใน MySQL:
   ```bash
   mysql -u root -p < server/schema.sql
   ```

2. **ตั้งค่า `.env`** – คัดลอกจาก `.env.example`:
   ```
   VITE_API_URL=http://localhost:3001
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=mtr_smart_learning
   PORT=3001
   ```

3. **รัน API Server**:
   ```bash
   npm run server
   ```

4. **รัน Frontend** (ใน terminal อื่น):
   ```bash
   npm run dev
   ```

เมื่อ `VITE_API_URL` ถูกตั้งค่า แอปจะเชื่อมต่อกับ API (MySQL) โดยอัตโนมัติ

## Deploy: Shell UI + Electron

Electron โหลด UI จาก URL — อัปเดต UI ได้ทันทีโดยไม่ต้อง build/แจก Electron ใหม่

### ขั้นตอนที่ 0 — Deploy Shell UI ขึ้นเว็บ

```bash
npm run build:shell
```

อัปโหลดโฟลเดอร์ `dist/` ไปยัง hosting (Vercel, Netlify, VPS) เช่น `https://shell.mtr4263.com`

**หมายเหตุ:** ต้องตั้งค่า SPA fallback — ให้ทุก path serve `index.html`

#### Deploy ด้วย Docker

```bash
# Build image (กำหนด API URL ได้ผ่าน build-arg)
docker build --build-arg VITE_API_URL=https://api-media-smart-kids.mtr4263.com -t ui-electron-mtr-smart-kids .

# รัน container
docker run -p 80:80 ui-electron-mtr-smart-kids
```

เปิด `http://localhost` เพื่อดู Shell UI

### ขั้นตอนที่ 0.5 — ตั้งค่า Shell URL

แก้ `.env`:
```
VITE_SHELL_URL=https://shell.mtr4263.com
```

### ขั้นตอนที่ 1 — Deploy API (MySQL)

โฟลเดอร์ `api-deploy/` มีไฟล์ที่ต้อง Deploy API Server:

```powershell
cd api-deploy
git init
git add .
git commit -m "Initial: Media Smart Kids API"
git branch -M main
git remote add origin https://github.com/atmin009/api-electron-mtr-smart-kids.git
git push -u origin main
```

ดูรายละเอียดใน `api-deploy/PUSH-TO-GITHUB.md`

### ขั้นตอนที่ 1 — Deploy API Server

**1.1 เตรียม Server** (VPS, Railway, Render, หรือโฮสต์ที่มี Node.js + MySQL)

**1.2 อัปโหลดไฟล์**
- โฟลเดอร์ `server/`
- ไฟล์ `package.json`, `package-lock.json`
- ไฟล์ `server/schema.sql`

**1.3 สร้าง Database**
```bash
mysql -u root -p < server/schema.sql
```

**1.4 ตั้งค่า Environment Variables**
```
DB_HOST=your-mysql-host
DB_PORT=3306
DB_USER=your_user
DB_PASSWORD=your_password
DB_NAME=mtr_smart_learning
PORT=3001
```

**1.5 ติดตั้งและรัน**
```bash
npm install
npm run server
```

ใช้ **PM2** ถ้าต้องการให้รันต่อเนื่อง:
```bash
npm install -g pm2
pm2 start "npm run server" --name mtr-api
pm2 save
pm2 startup
```

**1.6 ตรวจสอบ**
- เปิด `http://your-server:3001/api/health` ควรได้ `{"ok":true}`
- Server ใช้ CORS อนุญาตทุก origin อยู่แล้ว

---

### ขั้นตอนที่ 2 — Build Electron

**2.1 แก้ `.env`** ให้ชี้ไปที่ API ที่ deploy แล้ว:
```
VITE_API_URL=https://api.your-domain.com
```
หรือ `http://your-server-ip:3001` ถ้าเข้าผ่าน IP โดยตรง (ไม่ใส่ `/` ท้าย URL)

**2.2 Build**
```bash
npm install
npm run electron:build
```

**2.3 ผลลัพธ์** ในโฟลเดอร์ `release/`:
- **Media Smart Kids Setup x.x.x.exe** — ตัวติดตั้ง
- **Media Smart Kids x.x.x.exe** — Portable (รันได้ทันที)

---

### ขั้นตอนที่ 3 — แจกจ่าย

แจกไฟล์ Setup.exe หรือ Portable exe ให้ผู้ใช้ — แอปจะเชื่อมต่อกับ API ที่ตั้งไว้โดยอัตโนมัติ

## ความละเอียด Smart TV

- ค่าเริ่มต้นหน้าต่าง: 1920×1080
- Tailwind breakpoints: `tv-hd` / `tv-fhd` (1920px), `tv-4k` (3840px)
- ฟอนต์และ spacing ปรับสำหรับการมองจากระยะไกล (TV)

## เทคโนโลยี

- **Electron** – Desktop shell
- **React 18** + **React Router 6**
- **Vite** – Build tool
- **Tailwind CSS** – Styling
- **TypeScript**

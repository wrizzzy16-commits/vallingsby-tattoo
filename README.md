# Vällingby Tattoo AB — Webbplats

Modern, produktionsklar webbplats med kontaktformulär som skickar e-post direkt till företaget.

## Filstruktur

```
vällingby-tattoo/
├── public/
│   └── index.html       ← Frontend (lägg hit HTML-filen)
├── server.js            ← Node.js backend
├── package.json
├── .env.example         ← Mall för miljövariabler
└── README.md
```

## Snabbstart

### 1. Kopiera frontend-filen
```bash
mkdir public
cp index.html public/index.html
```

### 2. Installera beroenden
```bash
npm install
```

### 3. Konfigurera miljövariabler
```bash
cp .env.example .env
# Öppna .env och fyll i dina SMTP-uppgifter och e-postadress
```

### 4. Starta servern

**Utveckling (auto-reload):**
```bash
npm run dev
```

**Produktion:**
```bash
npm start
```

#### Åtkomst från datorn
Öppna webbläsaren på: http://localhost:3000

#### Åtkomst från telefon
1. Hitta din dators lokala IP-adress:
   - **Windows:** Öppna PowerShell och kör `ipconfig` → se efter "IPv4 Address" (t.ex. 192.168.1.100)
2. Se till att servern lyssnar på alla nätverksgränssnitt (se server.js)
3. Öppna på din telefon: `http://<din-datorsIP>:3000`
   - T.ex. `http://192.168.1.100:3000`

---

## Gmail-inställningar (rekommenderat)

1. Gå till ditt Google-konto → Säkerhet
2. Aktivera **tvåstegsverifiering**
3. Gå till Säkerhet → **App-lösenord**
4. Skapa ett app-lösenord för "E-post / Windows-dator"
5. Kopiera det 16-siffriga lösenordet till `.env` som `SMTP_PASS`

---

## Produktion med PM2

```bash
npm install -g pm2
pm2 start server.js --name "tattoo-backend"
pm2 save
pm2 startup   # Autostart vid omstart
```

## Produktion med Docker

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["node", "server.js"]
```

```bash
docker build -t vallingby-tattoo .
docker run -d -p 3000:3000 --env-file .env vallingby-tattoo
```

---

## Deployment på olika plattformar

### Railway / Render / Fly.io
- Pusha koden till GitHub
- Koppla repot till plattformen
- Lägg till miljövariablerna i plattformens dashboard
- Klart!

### VPS (Ubuntu/Nginx)
1. Installera Node.js + Nginx
2. Konfigurera Nginx som reverse proxy:
```nginx
server {
    listen 80;
    server_name vällingbytattoo.se www.vällingbytattoo.se;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```
3. Konfigurera SSL med Certbot: `sudo certbot --nginx`

---

## API-endpoint

```
POST /api/contact
Content-Type: application/json

{
  "name":    "Anna Svensson",
  "email":   "anna@example.com",
  "phone":   "+46 70 123 45 67",
  "style":   "Fine Line",
  "message": "Jag vill ha en fin blomma på handleden..."
}
```

**Svar (200 OK):**
```json
{ "success": true, "message": "Tack! Vi återkommer inom 24 timmar." }
```

**Svar (400 Validation Error):**
```json
{ "success": false, "errors": { "email": "Ogiltig e-postadress." } }
```

---

## Rate limiting
Formuläret är skyddat mot spam med max **10 förfrågningar per 15 minuter** per IP-adress.

## Säkerhet
- Helmet.js för HTTP-säkerhetsheaders
- Input sanitisering mot XSS
- Server-side validering (aldrig enbart frontend)
- CORS begränsat till tillåtna domäner
- Rate limiting mot spam/DDoS

---

## Snabb deployment för åtkomst från hela världen 🌍

### Alternativ 1: Railway (Rekommenderat - Enkelt)
1. Gå till https://railway.app och skapa konto
2. Klicka "Start a New Project" → "Deploy from GitHub repo"
3. Pusha din kod till GitHub (eller använd Railway's git)
4. Railway auto-detectar Node.js och deployar
5. Lägg till miljövariablerna i Railway dashboard
6. Får en gratis URL typ: `https://vallingsby-tattoo.up.railway.app`

### Alternativ 2: Render (Gratis tier tillgänglig)
1. Gå till https://render.com och skapa konto
2. "New +" → "Web Service"
3. Koppla GitHub repot
4. Välj "Node" som runtime
5. Build Command: `npm install`
6. Start Command: `npm start`
7. Lägg till environment variables
8. Får en URL typ: `https://vallingsby-tattoo.onrender.com`

### Alternativ 3: Fly.io
1. Installera flyctl: `npm install -g @flydotio/flyctl`
2. `fly launch` i projektmappen
3. Följ instruktionerna
4. `fly deploy`

---

**Alla alternativ ger dig en HTTPS-URL som fungerar från hela världen!**

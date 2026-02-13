# WhatsApp Marine Data Bot - Vercel

Bot WhatsApp otomatis untuk mengirim informasi kondisi laut setiap 30 menit.

## 📁 Struktur File

```
api_wa/
├── api/
│   └── send-marine-update.js    # Serverless function utama
├── vercel.json                   # Konfigurasi Vercel + Cron
├── package.json                  # Package info
└── testingDatabase.js            # File lama (tidak dipakai lagi)
```

## 🚀 Cara Deploy ke Vercel

### 1. Install Vercel CLI (opsional)
```bash
npm install -g vercel
```

### 2. Deploy via GitHub (Recommended)
1. Push kode ini ke GitHub repository
2. Buka [vercel.com](https://vercel.com)
3. Login dan klik "Add New Project"
4. Import repository GitHub kamu
5. Klik "Deploy"

### 3. Deploy via CLI
Dari folder `api_wa`, jalankan:
```bash
vercel
```

## ⏰ Cron Job

Bot ini akan otomatis berjalan setiap **30 menit** (diatur di `vercel.json`):
- Schedule: `*/30 * * * *`
- Endpoint: `/api/send-marine-update`

**PENTING:** Cron jobs di Vercel hanya tersedia di paket **Pro** atau lebih tinggi.

## 🔧 Konfigurasi

Edit variabel di [api/send-marine-update.js](api/send-marine-update.js#L1-L3):

```javascript
const API_URL = "https://api-weather-iota.vercel.app/api/marine/latest";
const WA_TOKEN = "wY5MeJRRvTzS2S2aaEce";  // Token Fonnte kamu
const WA_TARGET = "120363423269661129@g.us";  // ID grup/nomor tujuan
```

### Cara Mendapatkan WA_TARGET:
1. Kirim pesan ke bot Fonnte: "Get Device"
2. Bot akan reply dengan device info
3. Kirim pesan ke grup/kontak tujuan
4. Cek logs di dashboard Fonnte untuk melihat ID target

## 🧪 Testing Manual

Setelah deploy, kamu bisa test manual dengan mengakses URL:
```
https://[your-project].vercel.app/api/send-marine-update
```

## 📊 Monitoring

- **Logs**: Cek di Vercel Dashboard → Project → Deployments → Functions
- **Cron Runs**: Vercel Dashboard → Project → Settings → Cron Jobs

## ⚠️ Catatan Penting

1. **Vercel Cron Limitations**:
   - Hanya untuk Vercel Pro plan atau lebih tinggi
   - Jika pakai Free plan, pertimbangkan alternatif:
     - [cron-job.org](https://cron-job.org)
     - [EasyCron](https://www.easycron.com)
     - [GitHub Actions](https://github.com/features/actions)

2. **Alternative untuk Free Plan**:
   Gunakan external cron service yang hit endpoint kamu setiap 30 menit:
   ```
   https://[your-project].vercel.app/api/send-marine-update
   ```

3. **Rate Limits**:
   - Pastikan API Fonnte kamu punya quota cukup
   - 24 jam × 2 pesan/jam = 48 pesan per hari

## 🆘 Troubleshooting

### Pesan tidak terkirim?
1. Cek logs di Vercel Dashboard
2. Pastikan WA_TOKEN dan WA_TARGET benar
3. Cek quota Fonnte kamu
4. Test manual dengan buka URL endpoint

### Cron tidak jalan?
1. Pastikan sudah upgrade ke Vercel Pro
2. Atau gunakan external cron service
3. Cek Vercel Dashboard → Cron Jobs

## 📝 License

MIT

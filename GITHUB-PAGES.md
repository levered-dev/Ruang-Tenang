# GitHub Pages + Sembang AI

GitHub Pages menerbitkan fail statik tetapi tidak menjalankan `server.cjs`. Sembang pada komputer berfungsi kerana `npm start` menjalankan Node.js. GitHub Actions Secrets tidak menyediakan pelayan API masa jalan; jangan menggunakan Actions untuk menyuntik kunci Gemini ke HTML atau JavaScript.

## 1. Hoskan API Node.js

Sambungkan repositori atau ekstrak projek pada hos Node.js 20+ yang menyediakan HTTPS. Pilih folder yang mengandungi `package.json` sebagai direktori akar projek dan gunakan `npm start` sebagai perintah mula. Gunakan nilai berikut dalam tetapan pembolehubah persekitaran hos (jangan komit ke GitHub):

| Nama | Nilai |
| --- | --- |
| `NODE_ENV` | `production` |
| `HOST` | `0.0.0.0` jika hos memerlukan pelayan mendengar pada semua antara muka |
| `PORT` | Port yang diperuntukkan hos (biasanya diisi automatik) |
| `GEMINI_API_KEY` | Kunci Gemini **baharu**, daripada akaun anda |
| `APP_PASSWORD` | Kata laluan untuk akses terus ke hos Node (minimum 12 aksara); gunakan nilai berasingan daripada kod akses |
| `PAGES_ORIGIN` | Contoh `https://namaanda.github.io`, **tanpa** `/ruang-tenang/` atau garis miring di hujung. Jika menggunakan domain khas, masukkan origin domain khas yang dibuka oleh pengguna. |
| `CHAT_ACCESS_TOKEN` | Kod akses rawak yang berasingan, minimum 24 aksara daripada `A–Z`, `a–z`, `0–9`, `.`, `_`, `~`, `-`. Kongsi hanya dengan pengguna yang dibenarkan. |
| `GEMINI_MODEL` | Pilihan. Lalai `gemini-3.5-flash-lite`. |

Jika hos menggunakan proksi HTTPS, kekalkan pengepala `Origin` dan `Host`, dan benarkan permintaan `POST` dan `OPTIONS` ke `/api/chat`. Gunakan kata laluan dan kod akses yang berbeza. Jangan guna kunci Gemini sebagai kod akses. Batalkan kunci lama yang telah dikongsi sebelum menghasilkan kunci pengganti.

## 2. Sambungkan laman GitHub Pages

Dalam `index.html` yang diterbitkan, ubah **URL sahaja** (contoh ini perlu diganti dengan URL hos anda):

```html
<meta name="ruang-chat-api" content="https://hos-api-anda.example/api/chat">
```

Komit dan terbitkan versi projek yang baharu pada GitHub Pages seperti biasa. Pastikan hanya URL awam berada dalam meta tag. Buka semula laman selepas penerbitan; jika versi lama masih kelihatan, muat semula sekali lagi selepas service worker memasang versi baharu. Jangan kosongkan data laman jika belum membuat sandaran jurnal.

Buka **Sembang AI → Akses Sembang AI**, masukkan nilai `CHAT_ACCESS_TOKEN` daripada pentadbir, dan hantar satu mesej ujian. Kod akses kekal dalam memori tab sahaja; masukkan semula selepas muat semula. Sembang memerlukan internet. CORS mengehadkan origin pelayar, tetapi bukan pengganti kod akses. Jangan terbitkan kod secara umum atau menggunakan susunan ini tanpa kawalan tambahan untuk pengguna awam.

## Pilihan lebih mudah: satu hos sahaja

Jika tidak perlu mengekalkan URL GitHub Pages, hoskan **keseluruhan PWA dan API** pada hos Node.js yang sama. Biarkan `ruang-chat-api` kosong dan jangan tetapkan `PAGES_ORIGIN` / `CHAT_ACCESS_TOKEN`. Dengan `GEMINI_API_KEY` dan `APP_PASSWORD` pada hos, laman dan API menggunakan HTTPS serta pengesahan yang sama; tiada kod akses kedua diperlukan. Repositori masih boleh disimpan di GitHub.

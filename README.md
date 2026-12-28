# Ruang Tenang 4.18.1 — PWA iPhone dengan kamera dan sembang AI

## Pratonton di komputer

Perlu Node.js 20 atau lebih baharu. Ekstrak ZIP, buka terminal dalam folder `Ruang-Tenang-PWA`, kemudian jalankan:

```powershell
npm install
npm start
```

Buka `http://127.0.0.1:8753/`. Projek tidak mempunyai kebergantungan npm; `npm install` boleh dilangkau. `npm test` menjalankan ujian proksi dengan respons Gemini tiruan, tanpa memerlukan kunci atau internet.

## Aktifkan Sembang AI (Gemini)

Tetapkan pembolehubah persekitaran `GEMINI_API_KEY` **di pelayan**, kemudian mulakan pelayan semula. Contoh PowerShell (gantikan teks contoh secara setempat, bukan dalam fail projek atau chat):

```powershell
$env:GEMINI_API_KEY = 'KUNCI_GEMINI_ANDA'
npm start
```

`GEMINI_MODEL` ialah pilihan, dengan lalai `gemini-3.5-flash-lite`. Jika model itu tidak tersedia untuk akaun anda, tetapkan nama model Gemini yang tersedia dalam akaun anda. Kunci Android asal tidak digunakan atau disertakan. Sembang memerlukan internet dan proksi `POST /api/chat`; hos statik sahaja tidak dapat membalas. Hanya mesej anda dan sebahagian konteks perbualan dihantar; Mood disertakan hanya jika togolnya dipilih. Foto, rekod jurnal dan skor kamera tidak dihantar oleh aplikasi. Sejarah sembang disimpan setempat dan boleh dipadam melalui skrin AI.

## Hoskan dan pasang di iPhone

- **Dengan Sembang AI:** hoskan keseluruhan projek pada hos Node.js dan jalankan `npm start` di akar domain HTTPS. Di belakang proksi HTTPS, pastikan ia meneruskan `Host` asal serta laluan `/api/chat`. Tetapkan `NODE_ENV=production`, `GEMINI_API_KEY`, dan `APP_PASSWORD` (minimum 12 aksara) sebagai pembolehubah persekitaran hos. Untuk hos yang memerlukannya, tetapkan `HOST=0.0.0.0`, dan gunakan `PORT` yang diperuntukkan oleh hos. Apabila `APP_PASSWORD` ditetapkan, nama pengguna ialah `ruang`, dan halaman serta API dilindungi pengesahan HTTP Basic. Jangan gunakan HTTP biasa atau dedahkan proksi Gemini tanpa kawalan akses. Had permintaan asas dalam kod ini bukan pengganti kawalan penyalahgunaan hos bagi edaran awam.
- **Tanpa Sembang AI:** terbitkan `index.html`, `styles.css`, `app.js`, `ai.js`, `sw.js`, `manifest.webmanifest`, `assets/` dan `icons/` pada hos statik HTTPS. Kamera masih boleh digunakan dengan internet dan izin Safari. Jangan muat naik fail persekitaran atau sumber pelayan ke hos statik.
- Dalam Safari pada iPhone, buka URL HTTPS, pilih **Kongsi → Tambah ke Skrin Utama**. Hidupkan **Buka sebagai Aplikasi Web** jika pilihan itu dipaparkan. Buka sekali daripada ikon semasa dalam talian sebelum menguji luar talian.

## Kamera dan penyimpanan

Buka **Utama → Imbas wajah & mood**, atau gunakan butang grid tengah. Benarkan kamera hadapan dalam Safari. MediaPipe Face Landmarker, fail WASM dan model dimuat apabila kamera digunakan (jsDelivr dan Google Storage); kali pertama memerlukan internet. Video dianalisis dalam pelayar dan tidak dirakam atau disimpan. Cadangan berdasarkan isyarat senyuman, bukan ukuran emosi atau diagnosis. Pilih dan sahkan emosi sendiri sebelum disimpan. Jika model atau kamera tidak tersedia, pilih **Pilih emosi sendiri**. Aplikasi berhenti menggunakan kamera apabila panel ditutup atau apabila halaman disembunyikan.

Jurnal, rekod emosi, carta, rekod tidur, latihan berpemasa, profil dan jadual disimpan setempat. UI mengikuti susun atur Android dengan kawalan tema dan profil di atas, kad pastel, serta navigasi terapung. Jurnal dan latihan boleh dibuka luar talian selepas cache siap; kebolehan audio apabila skrin dikunci bergantung pada iOS. Tiada alarm ubat latar belakang: tetapkan peringatan dalam Jam atau Peringatan iPhone. Janji temu boleh dieksport sebagai `.ics`; semak masa dan tambah peringatan dalam aplikasi Kalendar.

Sandaran dalam Profil mengandungi data aplikasi, termasuk sejarah sembang, dan tidak disulitkan oleh aplikasi. Simpan di tempat peribadi. Tiada pemindahan automatik daripada Android. Pemulihan menerima sandaran JSON versi PWA dan menggantikan data semasa. Ilustrasi dan rakaman audio dikekalkan daripada arkib asal; semak hak penggunaan sebelum edaran awam. Notis lesen fon berada di `assets/Urbanist-OFL.txt`.

## Fungsi Ruang Tenang daripada aplikasi Android

- **Utama**: kata semangat boleh ditukar, kad janji temu akan datang dan pautan telefon **HEAL 15555** untuk Malaysia.
- **Notifikasi**: ketik loceng, tapis Semua/Ubat/Janji temu dan buka kad untuk melihat butiran. Ini senarai peringatan daripada jadual, bukan sejarah notifikasi iPhone.
- **Jadual**: pilih 1 jam, 1 hari atau 2 hari lebih awal, atau pilih waktu peringatan sendiri. Eksport janji temu dan jadual ubat harian sebagai `.ics`. Semak amaran dan pengulangan selepas import; sokongan import boleh berbeza mengikut aplikasi Kalendar. PWA tidak menjadualkan alarm sistem: untuk alarm yang mesti berbunyi apabila PWA ditutup, tetapkan secara berasingan dalam aplikasi Jam atau Peringatan iPhone.
- **Teknik**: Meditasi Pernafasan, Nafas Kotak, Meditasi Tidur dan Grounding 5-4-3-2-1. Rakaman asal yang dibekalkan dimainkan apabila anda menekan **Mula sesi**; tiada butang memainkan audio berasingan diperlukan. Audio ikut henti/sambung pemasa, boleh disenyapkan, dan nada pendek menandakan sesi selesai jika audio dibenarkan. Jika Safari menyekat audio, ketik **Mainkan audio**. Pemain web mungkin digantung ketika latar belakang atau skrin dikunci.

### Jika laman anda diterbitkan pada GitHub Pages

Lihat `GITHUB-PAGES.md` untuk menyambungkan Pages kepada pelayan Node.js HTTPS yang berasingan. GitHub Pages tidak menjalankan API sendiri. Jangan letak kunci Gemini dalam fail statik atau GitHub.

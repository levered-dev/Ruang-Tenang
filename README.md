# Ruang Tenang — PWA untuk iPhone

Port web untuk projek Android Ruang Tenang 4.18.1. Fail HTML, CSS, JavaScript dan aset tersimpan dalam projek ini; tiada Gradle, pakej npm, akaun atau pelayan aplikasi diperlukan.

## Pasang pada iPhone

1. Ekstrak ZIP. Terbitkan kandungan folder `Ruang-Tenang-PWA` (folder yang mengandungi `index.html`) pada hos laman statik **HTTPS**. Kekalkan `sw.js`, `manifest.webmanifest`, `assets/` dan `icons/` bersama fail utama. Boleh diterbitkan di subfolder; buka URL yang berakhir dengan `/`.
2. Buka URL HTTPS di **Safari** pada iPhone. Ketik **Kongsi → Tambah ke Skrin Utama**. Jika pilihan **Buka sebagai Aplikasi Web** dipaparkan, hidupkannya, kemudian ketik **Tambah**.
3. Buka aplikasi daripada ikon Skrin Utama semasa masih dalam talian, supaya service worker sempat menyimpan fail. Buka semula dalam Mod Pesawat untuk menguji luar talian. Membuka `index.html` sebagai fail tempatan tidak memasang PWA.

## Pratonton di komputer

Dengan Python 3, buka terminal dalam folder projek dan jalankan:

```sh
python -m http.server 8753 --bind 127.0.0.1
```

Buka `http://localhost:8753/` dalam pelayar komputer. `localhost` merupakan konteks khas untuk ujian service worker; alamat IP komputer melalui HTTP bukan pengganti hos HTTPS untuk pemasangan iPhone.

## Ciri yang tersedia

- Rekod emosi, jurnal dengan penghargaan dan kiraan perkataan, kalendar bulanan, graf emosi 7/30 hari dan ringkasan harian.
- Rekod tidur secara manual dan semakan kendiri tekanan, kebimbangan dan kemurungan. Skor ialah sebahagian daripada skor maksimum, bukan diagnosis atau peratus risiko. Purata 7 hari tidak mengira hari kosong sebagai sifar.
- Enam latihan berpemasa, dengan jeda, ulang, tambahan satu minit dan audio asal untuk latihan yang berkenaan. Audio hanya dimainkan atas tindakan pengguna dan iPhone boleh menghentikan audio atau menggantung halaman apabila skrin terkunci. Sesi yang ditutup secara manual tidak dikira selesai.
- Jadual ubat dan janji temu yang boleh disunting. Fail `.ics` boleh dieksport untuk janji temu; buka atau kongsi fail tersebut ke aplikasi kalendar yang menyokongnya, kemudian semak masa dan tambah peringatan jika diperlukan. Masa dalam fail ialah masa tempatan, tanpa zon waktu tetap.
- Profil, foto, tema dan sandaran JSON. Data disimpan dalam storan setempat pelayar/aplikasi web; tiada pemindahan automatik daripada Android, antara pelayar atau antara telefon. Buat sandaran dalam Profil. Data dan sandaran tidak disulitkan oleh aplikasi; jangan kongsi sandaran yang mengandungi catatan peribadi.

## Perbezaan daripada Android

- Tiada alarm latar belakang atau notifikasi push. Untuk peringatan yang perlu berbunyi ketika aplikasi ditutup, tetapkan secara berasingan dalam Jam, Kalendar atau Peringatan iPhone.
- Imbas wajah CameraX/ML Kit dan sembang Gemini tidak disertakan. Emosi masih boleh dipilih secara manual. Tiada kunci perkhidmatan daripada projek Android disertakan dalam port web ini.
- Sandaran import hanya menerima format Ruang Tenang PWA, bukan APK atau arkib Android. Pulih daripada sandaran menggantikan data PWA semasa.
- Cache boleh dikeluarkan oleh iOS. Jika itu berlaku, buka semula dari hos semasa dalam talian. Jika anda mengubah fail aplikasi untuk penerbitan seterusnya, ubah nama cache dalam `sw.js` dan kemas kini senarai `ASSETS` jika fail ditambah atau dibuang.

Ilustrasi, logo dan rakaman audio dikekalkan daripada arkib asal yang diberikan. Notis lesen fon Urbanist ada di `assets/Urbanist-OFL.txt`. Semak hak penggunaan aset sebelum menghoskannya secara umum.

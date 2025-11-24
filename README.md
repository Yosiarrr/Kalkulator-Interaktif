# Kalkulator Interaktif

Ini adalah aplikasi Kalkulator Interaktif sederhana (HTML/CSS/JS). Fitur utama:

- Tampilan angka dan hasil
- Button 0-9, operator + - × ÷, decimal point, CE, C, =
- Operasi aritmatika dasar dan perhitungan berantai dengan prioritas operator
- Penanganan pembagian dengan nol
- Keyboard support (angka, operator, Enter, Backspace, Delete)
- Riwayat 5 perhitungan terakhir
- Memory functions: `M+`, `M-`, `MR`, `MC`
- Responsive untuk mobile & desktop

Folder struktur:

```
d:/PrakPemWeb2025/Kalkulator/
  index.html
  css/styles.css
  js/app.js
  README.md
```

Cara menjalankan:

1. Buka file `index.html` di browser (double-click atau `File > Open` di browser).
2. Atau jalankan web server statis sederhana dan buka `http://localhost:PORT`.

Keyboard mappings singkat:

- `0-9`: angka
- `.`: decimal point
- `+ - * /`: operator (catatan: `*` dan `/` akan dipetakan ke × dan ÷)
- `Enter`: = (equals)
- `Backspace`: CE (hapus karakter terakhir)
- `Delete`: C (clear semua)
- `m` : recall memory (MR)

Catatan pengembangan:

- Parser internal sederhana digunakan untuk menghormati prioritas operator (shunting-yard + RPN evaluator).
- Jika ingin fitur tambahan (parentheses, keyboard shortcuts khusus untuk M+, M-, dll.), saya bisa tambahkan.

Selamat mencoba! Jika mau, saya bisa juga membuat paket ZIP atau menambahkan file `index.html` diroot dengan icon, atau menambahkan unit test ringan.

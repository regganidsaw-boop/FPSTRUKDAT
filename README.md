# Find Your Way at ITS

Aplikasi web interaktif untuk mencari rute antar gedung di kampus ITS Sukolilo, Surabaya. Proyek ini dibuat untuk mata kuliah **Struktur Data & Analisa Algoritma** (EAS), dengan peta dibangun menggunakan Leaflet dan OpenStreetMap, serta algoritma graph yang ditulis sendiri dengan JavaScript tanpa library algoritma.

## Daftar Isi

- [Screenshot dan Demo](#screenshot-dan-demo)
- [Fitur](#fitur)
- [Cara Menjalankan](#cara-menjalankan)
- [Cara Menggunakan](#cara-menggunakan)
- [Penjelasan Algoritma](#penjelasan-algoritma)
- [Kaitan dengan Materi EAS](#kaitan-dengan-materi-eas)
- [Struktur File](#struktur-file)
- [Mengubah Data](#mengubah-data)
- [Palet Warna](#palet-warna)
- [Teknologi](#teknologi)

## Screenshot dan Demo

> Screenshot dan video demo menyusul.

| Tampilan | Gambar |
|---|---|
| Halaman utama | _menyusul_ |
| Hasil rute mode Urut | _menyusul_ |
| Hasil rute mode Greedy | _menyusul_ |
| Animasi BFS / DFS dan tampilan Tree | _menyusul_ |
| Tampilan di layar HP | _menyusul_ |

Video demo: _menyusul_

## Fitur

- **Peta interaktif** dengan 15 lokasi penting di kampus ITS (Graha Sepuluh Nopember, Masjid Manarul Ilmi, Rektorat, Gedung DKV, Gedung Pusat Robotika, dan lainnya).
- **Pilih titik awal dan tujuan** langsung dengan mengklik marker di peta. Klik marker tujuan sekali lagi untuk membatalkan pilihan.
- **Dua mode rute**
  - **Urut**: mengunjungi tujuan persis sesuai urutan nomor pilihan.
  - **Greedy**: selalu memilih tujuan berikutnya yang paling dekat lewat jalan.
- **Hasil rute lengkap**: urutan kunjungan, rincian tiap ruas (simpul yang dilewati dan jaraknya), total jarak tempuh, dan perbandingan total jarak dengan mode lainnya.
- **Animasi kendaraan** yang bergerak di sepanjang rute.

## Cara Menggunakan

1. Klik marker pertama di peta untuk menentukan **Titik Awal (S)**.
2. Klik marker berikutnya untuk menambahkan **Tujuan**. Nomor menunjukkan urutan pilihan.
3. Pilih mode rute, **Urut** atau **Greedy**.
4. Tekan **Hitung Rute** untuk melihat rute, rincian, dan total jarak.
5. Gunakan **Reset** untuk mengosongkan semua pilihan.
6. Di kartu **Searching Algorithm**, tekan **Jalankan BFS**, **Jalankan DFS**, atau **Tampilkan Pohon** untuk melihat cara graph ditelusuri. Jika titik awal belum dipilih, penelusuran dimulai dari Masjid Manarul Ilmi.

## Penjelasan Algoritma

Semua algoritma ada di `js/algoritma.js` dan sengaja dipisahkan dari kode tampilan (tidak ada DOM atau Leaflet di dalamnya).

### Pemodelan Graph

Kampus dimodelkan sebagai **graph tidak berarah berbobot**. Tiap lokasi adalah simpul (node), dan tiap jalan adalah sisi (edge) yang bobotnya jarak dalam meter. Graph disimpan sebagai **Adjacency List**, yaitu setiap simpul punya daftar tetangga beserta jaraknya.

```js
{
  perpus: [{ ke: "rektorat", jarak: 118 }, { ke: "kantin", jarak: ... }, ...],
  ...
}
```

Karena jalan dua arah, setiap pasangan jalan dimasukkan ke kedua simpul. Tidak semua lokasi saling terhubung langsung, sehingga pencarian jalur terpendek tetap bermakna. Fungsi: `buatGraph`.

### Rumus Haversine

Menghitung jarak lurus antara dua titik koordinat (latitude dan longitude) di permukaan bumi. Rumus ini dipakai karena bumi melengkung, jadi rumus jarak bidang datar kurang tepat.

1. Selisih latitude dan longitude diubah dari derajat ke radian.
2. Hitung `a = sin²(Δlat/2) + cos(lat1) · cos(lat2) · sin²(Δlng/2)`.
3. Hitung sudut tengah `c = 2 · atan2(√a, √(1−a))`.
4. Jarak = jari-jari bumi (6.371.000 m) × `c`, dibulatkan ke meter.

Hasilnya dipakai sebagai bobot setiap edge. Fungsi: `hitungJarakMeter`.

### BFS (Breadth-First Search)

Menelusuri graph **melebar, lapis demi lapis**, mulai dari titik awal. BFS memakai **Queue** (FIFO): simpul yang masuk lebih dulu diproses lebih dulu. Simpul ditandai saat masuk antrean supaya tidak diproses dua kali.

- Mengunjungi semua tetangga langsung dulu, baru tetangga dari tetangga.
- Di aplikasi ini BFS juga dipakai di `semuaTerhubung` untuk memeriksa apakah semua tujuan bisa dijangkau dari titik awal.

Kompleksitas: O(V + E). Fungsi: `bfs`.

### DFS (Depth-First Search)

Menelusuri graph **sedalam mungkin** di satu cabang sebelum mundur (backtrack) ke cabang lain. DFS di sini memakai **rekursi**, dengan penanda kunjungan agar tidak terjebak siklus.

- Urutan kunjungan berbeda dengan BFS karena DFS langsung masuk ke tetangga pertama yang belum dikunjungi.
- Animasi di aplikasi membuat perbedaan BFS dan DFS terlihat langsung di peta.

Kompleksitas: O(V + E). Fungsi: `dfs`.

### Tree (Pohon BFS)

Hasil penelusuran BFS dibentuk menjadi struktur **Tree**. Setiap node punya `id`, `induk`, dan daftar `anak`. Tetangga yang pertama kali ditemukan lewat sebuah simpul menjadi anak simpul itu, sehingga graph (yang boleh punya siklus) berubah menjadi pohon tanpa siklus. Titik awal menjadi **akar (root)**. Di panel, pohon ditampilkan berindentasi secara rekursif. Fungsi: `buatPohon`.

### Dijkstra

Mencari **jalur terpendek** dari satu simpul asal ke simpul tujuan pada graph berbobot positif. Versi yang dipakai adalah versi sederhana tanpa heap.

1. Semua simpul diberi jarak `Infinity`, kecuali asal bernilai 0.
2. Ambil simpul yang belum selesai dengan jarak terkecil (dicari dengan loop biasa).
3. **Relaksasi**: untuk tiap tetangganya, jika lewat simpul ini jaraknya lebih pendek, perbarui jarak dan catat simpul sebelumnya.
4. Ulangi sampai tujuan terpilih atau tidak ada simpul yang terjangkau.
5. Susun jalur dengan berjalan mundur dari tujuan lewat catatan simpul sebelumnya, lalu dibalik.

Kompleksitas versi ini: O(V²). Fungsi: `dijkstra`. Dipakai untuk setiap ruas di mode Urut dan Greedy.

### Greedy (Nearest Neighbor)

Dipakai di mode **Greedy** untuk menentukan urutan kunjungan. Urutan klik pengguna diabaikan. Dari posisi sekarang, algoritma menghitung jarak jalan (hasil Dijkstra) ke semua tujuan yang belum dikunjungi, lalu **selalu memilih yang terdekat**. Setelah sampai, ia mengulangi dari posisi baru sampai semua tujuan habis.

Fungsi: `ruteGreedy`. Sebagai pembanding, mode **Urut** (`ruteSesuaiUrutan`) mengikuti urutan pilihan pengguna dan memakai Dijkstra untuk tiap ruas.

> **Catatan penting:** Greedy **tidak selalu menghasilkan total rute terpendek**. Ia hanya mengambil pilihan terbaik di setiap langkah (optimum lokal) tanpa melihat dampaknya ke langkah-langkah berikutnya. Karena itu bisa saja urutan pilihan pengguna (mode Urut) justru lebih pendek. Aplikasi menampilkan perbandingan total jarak kedua mode agar perbedaan ini terlihat.

## Kaitan dengan Materi EAS

| Materi | Penerapan di proyek | Lokasi |
|---|---|---|
| **Graph** | Kampus sebagai graph tidak berarah berbobot, disimpan sebagai Adjacency List. Lokasi jadi simpul, jalan jadi sisi berbobot jarak | `buatGraph`, `data.js` |
| **Tree** | Pohon BFS dari titik awal dengan relasi induk dan anak, ditampilkan berindentasi | `buatPohon`, `susunTeksPohon` di `app.js` |
| **BFS** | Penelusuran melebar memakai Queue, animasi di peta, dan pengecekan keterhubungan tujuan | `bfs`, `semuaTerhubung` |
| **DFS** | Penelusuran mendalam memakai rekursi, animasi di peta | `dfs` |
| **Greedy** | Mode Greedy memilih tujuan terdekat di setiap langkah (Nearest Neighbor) | `ruteGreedy` |
| **Dijkstra** | Jalur terpendek antar dua lokasi, dipakai di kedua mode rute | `dijkstra` |

## Struktur File

```
.
├── index.html        # Kerangka halaman dan panel kontrol
├── css/
│   └── style.css     # Tema dark mode, palet warna, dan tata letak
└── js/
    ├── data.js       # Daftar lokasi (node) dan jalan penghubung (edge)
    ├── algoritma.js  # Logika murni (tanpa DOM/Leaflet): Haversine, graph, Dijkstra, Greedy, BFS, DFS, Tree
    └── app.js        # Peta Leaflet, marker, interaksi, dan animasi
```

Urutan pemuatan script di `index.html` harus tetap: Leaflet, `data.js`, `algoritma.js`, lalu `app.js`.

## Mengubah Data

- **Menambah atau memindahkan lokasi**: edit `daftarLokasi` di `js/data.js` (`id`, `nama`, `lat`, `lng`).
- **Menambah atau mengubah jalan**: edit `daftarJalan` di `js/data.js`, berupa pasangan `id` lokasi.
- **Mengganti warna ruas rute**: edit array `warnaRuas` di `js/app.js`.
- **Mengganti warna tema**: edit variabel di bagian `:root` pada `css/style.css`.

## Palet Warna

| Warna | Kode | Dipakai untuk |
|---|---|---|
| Black | `#000000` | Latar dasar |
| Violet | `#7F3AED` | Warna utama, aksen kartu, marker biasa |
| Lime | `#C6FF34` | Tombol Hitung Rute, label, angka total |
| Fuchsia | `#F037A5` | Marker dan lencana tujuan, peringatan |
| Aquamarine | `#9BF0E1` | Marker dan lencana titik awal (S) |
| Klein Blue | `#4100F5` | Salah satu warna ruas rute |

## Teknologi

- HTML, CSS, dan JavaScript (tanpa framework)
- [Leaflet](https://leafletjs.com/) 1.9.4
- Tile peta dari [OpenStreetMap](https://www.openstreetmap.org/)

## Kredit

Data peta &copy; OpenStreetMap contributors.
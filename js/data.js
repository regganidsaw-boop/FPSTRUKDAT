// File data.js menyimpan daftar lokasi (node) dan daftar jalan penghubung (edge).
// Data dipisahkan dari algoritma dan tampilan agar mudah diubah tanpa mengutak-atik logika program.

// Daftar 15 lokasi di kampus ITS Sukolilo sesuai hasil verifikasi koordinat di peta.
const daftarLokasi = [
    { id: "gsn", nama: "Graha Sepuluh Nopember", lat: -7.276952, lng: 112.791063 },
    { id: "taman_alumni", nama: "Taman Alumni", lat: -7.280667, lng: 112.792060 },
    { id: "masjid", nama: "Masjid Manarul Ilmi", lat: -7.282303, lng: 112.792830 },
    { id: "gor", nama: "GOR Pertamina", lat: -7.283979, lng: 112.792031 },
    { id: "rektorat", nama: "Rektorat", lat: -7.281447011544945, lng: 112.79429418729865 },
    { id: "perpus", nama: "Lingkaran Perpustakaan", lat: -7.282034, lng: 112.795142 },
    { id: "informatika", nama: "Gedung Departemen Teknik Informatika", lat: -7.279626, lng: 112.797572 },
    { id: "dkv", nama: "Gedung DKV", lat: -7.278300484053833, lng: 112.79697250572278 },
    { id: "robotika", nama: "Gedung Pusat Robotika", lat: -7.277451565514214, lng: 112.79745780958146 },
    { id: "kantin", nama: "Kantin Pusat", lat: -7.284157, lng: 112.794034 },
    { id: "tower1", nama: "Tower 1", lat: -7.284967685234198, lng: 112.79390780908659 },
    { id: "tower2", nama: "Tower 2", lat: -7.285355, lng: 112.795357 },
    { id: "elektro", nama: "Gedung Elektro", lat: -7.285002115340997, lng: 112.79604459924222 },
    { id: "taman_infinits", nama: "Taman INFINITS", lat: -7.286129, lng: 112.795880 },
    { id: "asrama", nama: "Asrama Mahasiswa", lat: -7.288124969568918, lng: 112.79270689264504 }
];

// Daftar jalan dua arah yang menghubungkan pasangan lokasi berdasarkan id.
// Disusun mengikuti letak geografis pin terbaru agar membentuk jaringan jalan yang wajar dan saling terhubung,
// tetapi tidak semua titik terhubung langsung supaya algoritma Dijkstra tetap bermakna.
const daftarJalan = [
    ["gsn", "taman_alumni"],
    ["gsn", "robotika"],
    ["robotika", "dkv"],
    ["dkv", "informatika"],
    ["informatika", "perpus"],
    ["taman_alumni", "masjid"],
    ["taman_alumni", "rektorat"],
    ["masjid", "gor"],
    ["masjid", "rektorat"],
    ["masjid", "kantin"],
    ["rektorat", "perpus"],
    ["perpus", "kantin"],
    ["perpus", "elektro"],
    ["gor", "kantin"],
    ["gor", "asrama"],
    ["kantin", "tower1"],
    ["tower1", "tower2"],
    ["tower1", "asrama"],
    ["tower2", "elektro"],
    ["tower2", "taman_infinits"],
    ["elektro", "taman_infinits"],
    ["taman_infinits", "asrama"]
];

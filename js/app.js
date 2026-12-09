// File app.js mengatur peta Leaflet, tampilan marker, garis jalan, rute, dan interaksi pengguna.

// Koordinat pusat awal peta di area kampus ITS Sukolilo, Surabaya.
const koordinatPusatITS = [-7.2825, 112.7945];

// Membuat objek peta Leaflet pada elemen HTML dengan id "peta" dan zoom level 15 agar semua 15 titik terlihat.
const peta = L.map("peta").setView(koordinatPusatITS, 15);

// Memasang layer peta dasar gratis dari OpenStreetMap.
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap contributors"
}).addTo(peta);

// Membentuk graph dari data lokasi dan jalan agar siap dipakai algoritma.
const graphKampus = buatGraph(daftarLokasi, daftarJalan);

// Daftar warna berbeda untuk membedakan tiap ruas perjalanan pada peta dan panel hasil.
const warnaRuas = [
    "#7F3AED",  
    "#F037A5",  
    "#1FB5A0",  
    "#4100F5",  
    "#191414",  
    "#A472FF",  
    "#9EE61A",  
    "#FF4632",
]
// Layer khusus untuk menampung garis rute berwarna agar mudah dihapus saat Reset atau hitung ulang.
const layerRute = L.layerGroup().addTo(peta);

// Menyimpan pilihan pengguna saat ini:
// - titikAwal: id lokasi awal (null jika belum dipilih)
// - daftarTujuan: array berisi id lokasi tujuan secara berurutan
let titikAwal = null;
let daftarTujuan = [];

// Menyimpan semua objek marker Leaflet berdasarkan id lokasi agar ikonnya mudah diperbarui.
const kamusMarker = {};

// Mengambil elemen HTML di panel kiri yang perlu diperbarui.
const wadahTitikAwal = document.getElementById("wadah-titik-awal");
const daftarTujuanPanel = document.getElementById("daftar-tujuan-panel");
const pesanPeringatan = document.getElementById("pesan-peringatan");
const tombolHitungRute = document.getElementById("btn-hitung-rute");
const tombolReset = document.getElementById("btn-reset");
const kartuHasil = document.getElementById("kartu-hasil");
const wadahChipUrutan = document.getElementById("wadah-chip-urutan");
const daftarRuasHasil = document.getElementById("daftar-ruas-hasil");
const angkaTotalJarak = document.getElementById("angka-total-jarak");
const teksPerbandingan = document.getElementById("teks-perbandingan");
const daftarRadioMode = document.querySelectorAll('input[name="mode-rute"]');
const daftarKartuMode = document.querySelectorAll(".opsi-mode");
const tombolBfs = document.getElementById("btn-bfs");
const tombolDfs = document.getElementById("btn-dfs");
const tombolPohon = document.getElementById("btn-pohon");
const wadahHasilBelajar = document.getElementById("wadah-hasil-belajar");
const judulHasilBelajar = document.getElementById("judul-hasil-belajar");
const teksUrutanBelajar = document.getElementById("teks-urutan-belajar");
const tampilanPohon = document.getElementById("tampilan-pohon");

// Menyimpan ID timer animasi Searching Algorithm agar bisa dihentikan jika pengguna memulai aksi lain
let timerAnimasiBelajar = null;

// Menyimpan state animasi kendaraan agar bisa dihentikan saat rute diubah atau direset
let timerAnimasiKendaraan = null;
let markerKendaraan = null;

// Fungsi pembantu untuk mencari satu objek lokasi berdasarkan id-nya.
function cariLokasiById(idDicari) {
    for (let i = 0; i < daftarLokasi.length; i++) {
        if (daftarLokasi[i].id === idDicari) {
            return daftarLokasi[i];
        }
    }
    return null;
}

// Fungsi pembantu untuk mencari posisi (indeks) sebuah id di dalam array daftarTujuan.
// Mengembalikan -1 jika tidak ditemukan.
function cariIndeksTujuan(idDicari) {
    for (let i = 0; i < daftarTujuan.length; i++) {
        if (daftarTujuan[i] === idDicari) {
            return i;
        }
    }
    return -1;
}

// Fungsi pembantu untuk mengubah angka meter menjadi format teks yang mudah dibaca, misalnya 1250 -> "1.250 m".
function formatJarakMeter(meter) {
    return meter.toLocaleString("id-ID") + " m";
}

// Fungsi pembantu untuk membuat objek ikon L.divIcon sesuai jenis marker:
// jenis bisa berupa "biasa", "awal", atau "tujuan".
function buatIkonMarker(jenis, teksDiTengah) {
    let kelasTambahan = "";
    let ukuran = 18;

    if (jenis === "awal") {
        kelasTambahan = " marker-awal";
        ukuran = 28;
    } else if (jenis === "tujuan") {
        kelasTambahan = " marker-tujuan";
        ukuran = 28;
    } else if (jenis === "belajar") {
        kelasTambahan = " marker-belajar";
        ukuran = 28;
    }

    const titikTengah = ukuran / 2;

    return L.divIcon({
        className: "pembungkus-ikon-kosong",
        html: '<div class="marker-lokasi' + kelasTambahan + '">' + teksDiTengah + "</div>",
        iconSize: [ukuran, ukuran],
        iconAnchor: [titikTengah, titikTengah]
    });
}

// Fungsi untuk menggambar semua garis jalan penghubung (edge) di atas peta.
// Digambar lebih dulu sebelum marker agar titik marker selalu berada di lapisan paling atas.
function gambarSemuaJalan() {
    for (let i = 0; i < daftarJalan.length; i++) {
        const idAsal = daftarJalan[i][0];
        const idTujuan = daftarJalan[i][1];

        const lokasiAsal = cariLokasiById(idAsal);
        const lokasiTujuan = cariLokasiById(idTujuan);

        if (lokasiAsal !== null && lokasiTujuan !== null) {
            const titikGaris = [
                [lokasiAsal.lat, lokasiAsal.lng],
                [lokasiTujuan.lat, lokasiTujuan.lng]
            ];

            // Garis abu-abu putus-putus menandakan jalan yang tersedia pada graph
            L.polyline(titikGaris, {
                color: "#7F8C8D",
                weight: 3,
                opacity: 0.75,
                dashArray: "6, 6"
            }).addTo(peta);
        }
    }
}

// Fungsi untuk menggambar seluruh marker lokasi (node) dan memasang aksi kliknya.
function gambarSemuaMarker() {
    for (let i = 0; i < daftarLokasi.length; i++) {
        const lokasi = daftarLokasi[i];

        const marker = L.marker([lokasi.lat, lokasi.lng], {
            icon: buatIkonMarker("biasa", "")
        }).addTo(peta);

        // Menampilkan nama lokasi saat kursor diarahkan (hover) ke marker
        marker.bindTooltip(lokasi.nama, {
            direction: "top",
            offset: [0, -10]
        });

        // Saat marker diklik, tangani pemilihan titik awal atau tujuan
        marker.on("click", function () {
            tanganiKlikMarker(lokasi.id);
        });

        // Simpan referensi marker ke kamusMarker supaya ikon bisa diubah kapan saja
        kamusMarker[lokasi.id] = marker;
    }
}

// Fungsi yang dijalankan setiap kali pengguna mengklik salah satu marker di peta.
function tanganiKlikMarker(idLokasi) {
    if (titikAwal === null) {
        const indeksDiTujuan = cariIndeksTujuan(idLokasi);
        if (indeksDiTujuan !== -1) {
            daftarTujuan.splice(indeksDiTujuan, 1);
        }
        titikAwal = idLokasi;
    } else if (idLokasi === titikAwal) {
        return;
    } else {
        const indeks = cariIndeksTujuan(idLokasi);

        if (indeks === -1) {
            daftarTujuan.push(idLokasi);
        } else {
            daftarTujuan.splice(indeks, 1);
        }
    }

    // Jika pilihan berubah, bersihkan gambar rute lama agar hasil di layar tidak membingungkan
    bersihkanHasilRute();
    perbaruiTampilanPilihan();
}

// Menghapus satu tujuan tertentu dari daftarTujuan berdasarkan id-nya.
function hapusTujuan(idLokasi) {
    const indeks = cariIndeksTujuan(idLokasi);
    if (indeks !== -1) {
        daftarTujuan.splice(indeks, 1);
        bersihkanHasilRute();
        perbaruiTampilanPilihan();
    }
}

// Menghapus titik awal.
function hapusTitikAwal() {
    titikAwal = null;
    bersihkanHasilRute();
    perbaruiTampilanPilihan();
}

// Menghapus gambar garis rute dan menyembunyikan kartu hasil.
function bersihkanHasilRute() {
    hentikanAnimasiBelajar();
    hentikanAnimasiKendaraan();
    perbaruiTombolBelajarAktif(null);
    layerRute.clearLayers();
    kartuHasil.hidden = true;
    pesanPeringatan.hidden = true;
}

// Mengembalikan seluruh pilihan dan peta ke kondisi kosong seperti semula.
function resetSemuaPilihan() {
    hentikanAnimasiBelajar();
    wadahHasilBelajar.hidden = true;
    perbaruiTombolBelajarAktif(null);
    titikAwal = null;
    daftarTujuan = [];
    bersihkanHasilRute();
    perbaruiTampilanPilihan();
    peta.setView(koordinatPusatITS, 15);
}

// Memperbarui warna/angka seluruh marker di peta agar cocok dengan titikAwal dan daftarTujuan.
function perbaruiTampilanMarker() {
    for (let i = 0; i < daftarLokasi.length; i++) {
        const id = daftarLokasi[i].id;
        const marker = kamusMarker[id];

        if (id === titikAwal) {
            marker.setIcon(buatIkonMarker("awal", "S"));
            marker.setZIndexOffset(1000);
        } else {
            const indeksTujuan = cariIndeksTujuan(id);
            if (indeksTujuan !== -1) {
                marker.setIcon(buatIkonMarker("tujuan", indeksTujuan + 1));
                marker.setZIndexOffset(1000);
            } else {
                marker.setIcon(buatIkonMarker("biasa", ""));
                marker.setZIndexOffset(0);
            }
        }
    }
}

// Memperbarui angka marker tujuan sesuai urutan kunjungan hasil rute yang sebenarnya.
function perbaruiMarkerSesuaiUrutanRute(urutanKunjungan) {
    // Kembalikan semua ke marker biasa terlebih dahulu
    for (let i = 0; i < daftarLokasi.length; i++) {
        const id = daftarLokasi[i].id;
        kamusMarker[id].setIcon(buatIkonMarker("biasa", ""));
        kamusMarker[id].setZIndexOffset(0);
    }

    // Elemen ke-0 adalah titik awal ("S"), sisanya adalah tujuan sesuai urutan kunjungan (1, 2, 3...)
    for (let i = 0; i < urutanKunjungan.length; i++) {
        const id = urutanKunjungan[i];
        if (i === 0) {
            kamusMarker[id].setIcon(buatIkonMarker("awal", "S"));
        } else {
            kamusMarker[id].setIcon(buatIkonMarker("tujuan", i));
        }
        kamusMarker[id].setZIndexOffset(1000);
    }
}

// Memperbarui isi panel kiri (bagian Titik Awal dan Daftar Tujuan) agar selalu sinkron dengan peta.
function perbaruiPanelPilihan() {
    // 1. Perbarui bagian Titik Awal
    wadahTitikAwal.innerHTML = "";
    if (titikAwal === null) {
        wadahTitikAwal.className = "isi-titik-kosong";
        wadahTitikAwal.textContent = "Belum dipilih (klik titik di peta)";
    } else {
        const lokasiAwal = cariLokasiById(titikAwal);
        wadahTitikAwal.className = "item-titik";

        const lencana = document.createElement("span");
        lencana.className = "lencana-titik lencana-awal";
        lencana.textContent = "S";

        const nama = document.createElement("span");
        nama.className = "nama-titik";
        nama.textContent = lokasiAwal.nama;

        const tombolHapus = document.createElement("button");
        tombolHapus.className = "tombol-hapus";
        tombolHapus.type = "button";
        tombolHapus.title = "Hapus titik awal";
        tombolHapus.textContent = "×";
        tombolHapus.addEventListener("click", hapusTitikAwal);

        wadahTitikAwal.appendChild(lencana);
        wadahTitikAwal.appendChild(nama);
        wadahTitikAwal.appendChild(tombolHapus);
    }

    // 2. Perbarui bagian Daftar Tujuan
    daftarTujuanPanel.innerHTML = "";
    if (daftarTujuan.length === 0) {
        const itemKosong = document.createElement("li");
        itemKosong.className = "isi-titik-kosong";
        itemKosong.textContent = "Belum ada tujuan yang dipilih";
        daftarTujuanPanel.appendChild(itemKosong);
    } else {
        for (let i = 0; i < daftarTujuan.length; i++) {
            const idTujuan = daftarTujuan[i];
            const lokasiTujuan = cariLokasiById(idTujuan);

            const item = document.createElement("li");
            item.className = "item-titik";

            const lencana = document.createElement("span");
            lencana.className = "lencana-titik lencana-tujuan";
            lencana.textContent = i + 1;

            const nama = document.createElement("span");
            nama.className = "nama-titik";
            nama.textContent = lokasiTujuan.nama;

            const tombolHapus = document.createElement("button");
            tombolHapus.className = "tombol-hapus";
            tombolHapus.type = "button";
            tombolHapus.title = "Hapus tujuan";
            tombolHapus.textContent = "×";
            tombolHapus.addEventListener("click", function () {
                hapusTujuan(idTujuan);
            });

            item.appendChild(lencana);
            item.appendChild(nama);
            item.appendChild(tombolHapus);
            daftarTujuanPanel.appendChild(item);
        }
    }
}

// Fungsi gabungan agar setiap ada perubahan pilihan, peta dan panel selalu diperbarui bersama.
function perbaruiTampilanPilihan() {
    perbaruiTampilanMarker();
    perbaruiPanelPilihan();
}

// Mengubah array id jalur menjadi array koordinat [[lat, lng], ...] untuk digambar oleh Leaflet.
function ubahJalurJadiKoordinat(daftarIdJalur) {
    const hasilKoordinat = [];
    for (let i = 0; i < daftarIdJalur.length; i++) {
        const lokasi = cariLokasiById(daftarIdJalur[i]);
        if (lokasi !== null) {
            hasilKoordinat.push([lokasi.lat, lokasi.lng]);
        }
    }
    return hasilKoordinat;
}

// Menghitung ketebalan garis berdasarkan urutan ruas:
// ruas lebih awal dibuat lebih tebal agar jika dua ruas melewati jalan yang sama,
// ruas awal tetap tampak di bagian tepi di bawah ruas berikutnya.
function hitungKetebalanRuas(indeksRuas, totalRuas) {
    const tambahan = (totalRuas - 1 - indeksRuas) * 3;
    return Math.min(16, 4 + tambahan);
}

// Menggambar semua ruas rute di peta:
// Aturan wajib: gambar SEMUA garis putih terlebih dahulu sebagai alas, BARU gambar semua garis berwarna di atasnya.
function gambarRuteDiPeta(hasilRute) {
    layerRute.clearLayers();

    const daftarRuas = hasilRute.ruas;
    const jumlahRuas = daftarRuas.length;
    const semuaTitikRute = [];

    // Siapkan koordinat dan ketebalan tiap ruas terlebih dahulu
    const daftarKoordinatRuas = [];
    for (let i = 0; i < jumlahRuas; i++) {
        const koordinat = ubahJalurJadiKoordinat(daftarRuas[i].jalur);
        daftarKoordinatRuas.push(koordinat);

        for (let j = 0; j < koordinat.length; j++) {
            semuaTitikRute.push(koordinat[j]);
        }
    }

    // Tahap gambar 1: gambar semua garis putih terlebih dahulu supaya bingkai putih tidak menutupi garis warna ruas lain
    for (let i = 0; i < jumlahRuas; i++) {
        const tebalWarna = hitungKetebalanRuas(i, jumlahRuas);
        L.polyline(daftarKoordinatRuas[i], {
            color: "#FFFFFF",
            weight: tebalWarna + 4,
            opacity: 0.95
        }).addTo(layerRute);
    }

    // Tahap gambar 2: gambar semua garis berwarna di atas alas putih
    for (let i = 0; i < jumlahRuas; i++) {
        const tebalWarna = hitungKetebalanRuas(i, jumlahRuas);
        const warna = warnaRuas[i % warnaRuas.length];

        L.polyline(daftarKoordinatRuas[i], {
            color: warna,
            weight: tebalWarna,
            opacity: 0.95
        }).addTo(layerRute);
    }

    // Zoom peta otomatis agar seluruh jalur rute terlihat nyaman di layar
    if (semuaTitikRute.length > 0) {
        peta.fitBounds(semuaTitikRute, { padding: [45, 45] });
    }
}

// Mengisi Kartu "3. Hasil rute" dengan chip urutan kunjungan, rincian tiap ruas, total jarak, dan perbandingan mode.
function tampilkanPanelHasil(hasilRute, kalimatPerbandingan) {
    // 1. Tampilkan chip urutan kunjungan (S Awal -> 1 Tujuan1 -> 2 Tujuan2 ...)
    wadahChipUrutan.innerHTML = "";
    for (let i = 0; i < hasilRute.urutan.length; i++) {
        const lokasi = cariLokasiById(hasilRute.urutan[i]);

        const chip = document.createElement("span");
        chip.className = "chip-kunjungan";

        const lencana = document.createElement("span");
        if (i === 0) {
            lencana.className = "chip-lencana lencana-awal";
            lencana.textContent = "S";
        } else {
            lencana.className = "chip-lencana lencana-tujuan";
            lencana.textContent = i;
        }

        const teksNama = document.createElement("span");
        teksNama.textContent = lokasi.nama;

        chip.appendChild(lencana);
        chip.appendChild(teksNama);
        wadahChipUrutan.appendChild(chip);

        // Tambahkan tanda panah antar chip kecuali setelah chip terakhir
        if (i < hasilRute.urutan.length - 1) {
            const panah = document.createElement("span");
            panah.className = "panah-chip";
            panah.textContent = "→";
            wadahChipUrutan.appendChild(panah);
        }
    }

    // 2. Tampilkan rincian tiap ruas (strip warna, "A -> B", node yang dilewati, dan jarak)
    daftarRuasHasil.innerHTML = "";
    for (let i = 0; i < hasilRute.ruas.length; i++) {
        const ruas = hasilRute.ruas[i];
        const warna = warnaRuas[i % warnaRuas.length];
        const lokasiDari = cariLokasiById(ruas.dari);
        const lokasiKe = cariLokasiById(ruas.ke);

        // Susun daftar nama node yang dilewati pada ruas ini
        const daftarNamaJalur = [];
        for (let j = 0; j < ruas.jalur.length; j++) {
            const titikLewat = cariLokasiById(ruas.jalur[j]);
            if (titikLewat !== null) {
                daftarNamaJalur.push(titikLewat.nama);
            }
        }

        const itemRuas = document.createElement("div");
        itemRuas.className = "item-ruas";

        const strip = document.createElement("div");
        strip.className = "strip-warna-ruas";
        strip.style.backgroundColor = warna;

        const isiRuas = document.createElement("div");
        isiRuas.className = "isi-ruas";

        const infoRuas = document.createElement("div");
        infoRuas.className = "info-ruas";

        const judul = document.createElement("div");
        judul.className = "judul-ruas";
        judul.textContent = lokasiDari.nama + " → " + lokasiKe.nama;

        const jalurTeks = document.createElement("div");
        jalurTeks.className = "jalur-ruas";
        jalurTeks.textContent = "Lewat: " + daftarNamaJalur.join(" → ");

        const jarakTeks = document.createElement("div");
        jarakTeks.className = "jarak-ruas";
        jarakTeks.textContent = formatJarakMeter(ruas.jarak);

        infoRuas.appendChild(judul);
        infoRuas.appendChild(jalurTeks);
        isiRuas.appendChild(infoRuas);
        isiRuas.appendChild(jarakTeks);
        itemRuas.appendChild(strip);
        itemRuas.appendChild(isiRuas);

        daftarRuasHasil.appendChild(itemRuas);
    }

    // 3. Tampilkan total jarak di kotak gelap dan kalimat perbandingan dengan mode lain
    angkaTotalJarak.textContent = formatJarakMeter(hasilRute.total);
    teksPerbandingan.innerHTML = kalimatPerbandingan;

    // Tampilkan kartu hasil yang sebelumnya disembunyikan
    kartuHasil.hidden = false;
}

// Mengambil nilai mode yang sedang dipilih ("urutan" atau "greedy").
function ambilModeDipilih() {
    for (let i = 0; i < daftarRadioMode.length; i++) {
        if (daftarRadioMode[i].checked) {
            return daftarRadioMode[i].value;
        }
    }
    return "urutan";
}

// Memberi border warna tema pada kartu mode yang sedang aktif.
function perbaruiTampilanModeAktif() {
    for (let i = 0; i < daftarKartuMode.length; i++) {
        const radio = daftarKartuMode[i].querySelector('input[type="radio"]');
        if (radio !== null && radio.checked) {
            daftarKartuMode[i].classList.add("aktif");
        } else {
            daftarKartuMode[i].classList.remove("aktif");
        }
    }
}

// Menyusun satu kalimat perbandingan total jarak antara mode yang sedang aktif dengan mode lainnya.
function buatKalimatPerbandingan(modeDipilih, hasilUrutan, hasilGreedy) {
    const selisih = Math.abs(hasilUrutan.total - hasilGreedy.total);
    const teksSelisih = '<span class="angka-banding-selisih">' + formatJarakMeter(selisih) + "</span>";
    const teksGreedy = '<span class="angka-banding-lain">' + formatJarakMeter(hasilGreedy.total) + "</span>";
    const teksUrut = '<span class="angka-banding-lain">' + formatJarakMeter(hasilUrutan.total) + "</span>";

    if (modeDipilih === "urutan") {
        if (hasilGreedy.total < hasilUrutan.total) {
            return "Dibandingkan mode Greedy (" + teksGreedy +
                "), mode Urut lebih panjang " + teksSelisih + ".";
        } else if (hasilGreedy.total > hasilUrutan.total) {
            return "Dibandingkan mode Greedy (" + teksGreedy +
                "), mode Urut justru lebih pendek " + teksSelisih + ".";
        } else {
            return "Total jarak mode Urut sama persis dengan mode Greedy (" + teksGreedy + ").";
        }
    } else {
        if (hasilGreedy.total < hasilUrutan.total) {
            return "Dibandingkan mode Urut (" + teksUrut +
                "), mode Greedy lebih hemat " + teksSelisih + ".";
        } else if (hasilGreedy.total > hasilUrutan.total) {
            return "Dibandingkan mode Urut (" + teksUrut +
                "), mode Greedy lebih panjang " + teksSelisih + ".";
        } else {
            return "Total jarak mode Greedy sama persis dengan mode Urut (" + teksUrut + ").";
        }
    }
}

// Fungsi utama saat pengguna menekan tombol "Hitung Rute".
function jalankanPerhitunganRute() {
    hentikanAnimasiBelajar();
    perbaruiTombolBelajarAktif(null);
    pesanPeringatan.hidden = true;

    if (titikAwal === null) {
        pesanPeringatan.textContent = "Silakan pilih Titik Awal (S) di peta terlebih dahulu.";
        pesanPeringatan.hidden = false;
        return;
    }

    if (daftarTujuan.length === 0) {
        pesanPeringatan.textContent = "Silakan pilih minimal 1 titik Tujuan di peta.";
        pesanPeringatan.hidden = false;
        return;
    }

    // Hitung kedua mode sekaligus agar total jaraknya bisa dibandingkan secara langsung
    const modeDipilih = ambilModeDipilih();
    const hasilUrutan = ruteSesuaiUrutan(graphKampus, titikAwal, daftarTujuan);
    const hasilGreedy = ruteGreedy(graphKampus, titikAwal, daftarTujuan);

    let hasilRute = hasilUrutan;
    if (modeDipilih === "greedy") {
        hasilRute = hasilGreedy;
    }

    if (hasilRute.ruas.length === 0 || hasilRute.total === Infinity) {
        pesanPeringatan.textContent = "Ada tujuan yang tidak terhubung jalan dari titik awal.";
        pesanPeringatan.hidden = false;
        return;
    }

    const kalimatPerbandingan = buatKalimatPerbandingan(modeDipilih, hasilUrutan, hasilGreedy);

    // Gambar rute berwarna di peta, perbarui angka marker ke urutan kunjungan sebenarnya, dan tampilkan panel hasil
    gambarRuteDiPeta(hasilRute);
    perbaruiMarkerSesuaiUrutanRute(hasilRute.urutan);
    tampilkanPanelHasil(hasilRute, kalimatPerbandingan);
    mulaiAnimasiKendaraan(hasilRute);

    // Gulir halus agar kartu hasil langsung terlihat (sangat membantu pada tampilan HP)
    kartuHasil.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

// Pasang event listener untuk pilihan mode agar border aktif langsung berubah
for (let i = 0; i < daftarRadioMode.length; i++) {
    daftarRadioMode[i].addEventListener("change", function () {
        perbaruiTampilanModeAktif();

        // Jika hasil rute sudah tampil, langsung hitung ulang agar perubahan mode langsung terlihat
        if (!kartuHasil.hidden && titikAwal !== null && daftarTujuan.length > 0) {
            jalankanPerhitunganRute();
        }
    });
}

// Pasang aksi pada tombol Hitung Rute dan Reset
tombolHitungRute.addEventListener("click", jalankanPerhitunganRute);
tombolReset.addEventListener("click", resetSemuaPilihan);

// --- BAGIAN MODE BELAJAR (BFS, DFS, TREE) ---

// Menghentikan animasi penelusuran yang sedang berjalan jika ada.
function hentikanAnimasiBelajar() {
    if (timerAnimasiBelajar !== null) {
        clearInterval(timerAnimasiBelajar);
        timerAnimasiBelajar = null;
    }
}

// Menentukan titik awal Mode Belajar: memakai titikAwal jika sudah dipilih, atau default "masjid".
function ambilTitikMulaiBelajar() {
    if (titikAwal !== null) {
        return titikAwal;
    }
    return "masjid";
}

// Memberi tanda tombol mana yang sedang aktif di kartu Mode Belajar.
function perbaruiTombolBelajarAktif(tombolAktif) {
    tombolBfs.classList.remove("aktif");
    tombolDfs.classList.remove("aktif");
    tombolPohon.classList.remove("aktif");

    if (tombolAktif !== null) {
        tombolAktif.classList.add("aktif");
    }
}

// Menyalakan semua marker kembali ke ukuran kecil sebelum animasi Mode Belajar dimulai.
function resetMarkerKeBiasa() {
    for (let i = 0; i < daftarLokasi.length; i++) {
        const id = daftarLokasi[i].id;
        kamusMarker[id].setIcon(buatIkonMarker("biasa", ""));
        kamusMarker[id].setZIndexOffset(0);
    }
}

// Menjalankan animasi penelusuran BFS atau DFS satu per satu pada marker (berwarna ungu bernomor).
function jalankanAnimasiPenelusuran(jenisAlgoritma) {
    hentikanAnimasiBelajar();
    hentikanAnimasiKendaraan();
    layerRute.clearLayers();
    kartuHasil.hidden = true;

    const titikMulai = ambilTitikMulaiBelajar();
    const lokasiMulai = cariLokasiById(titikMulai);

    let urutanPenelusuran = [];
    if (jenisAlgoritma === "bfs") {
        urutanPenelusuran = bfs(graphKampus, titikMulai);
        perbaruiTombolBelajarAktif(tombolBfs);
        judulHasilBelajar.textContent = "Urutan BFS dari " + lokasiMulai.nama;
    } else {
        urutanPenelusuran = dfs(graphKampus, titikMulai);
        perbaruiTombolBelajarAktif(tombolDfs);
        judulHasilBelajar.textContent = "Urutan DFS dari " + lokasiMulai.nama;
    }

    // Siapkan kotak hasil teks Mode Belajar (sembunyikan tampilan pohon)
    wadahHasilBelajar.hidden = false;
    tampilanPohon.hidden = true;
    teksUrutanBelajar.hidden = false;
    teksUrutanBelajar.textContent = "Memulai penelusuran...";

    resetMarkerKeBiasa();

    // Tampilkan animasi menyala ungu satu per satu setiap 400 milidetik
    let langkah = 0;
    const daftarTeksLangkah = [];

    timerAnimasiBelajar = setInterval(function () {
        if (langkah >= urutanPenelusuran.length) {
            hentikanAnimasiBelajar();
            return;
        }

        const idSekarang = urutanPenelusuran[langkah];
        const lokasiSekarang = cariLokasiById(idSekarang);
        const nomorUrut = langkah + 1;

        kamusMarker[idSekarang].setIcon(buatIkonMarker("belajar", nomorUrut));
        kamusMarker[idSekarang].setZIndexOffset(1000);
        daftarTeksLangkah.push(nomorUrut + ". " + lokasiSekarang.nama);
        teksUrutanBelajar.textContent = daftarTeksLangkah.join(" → ");

        langkah = langkah + 1;
    }, 400);
}

// Menyusun teks pohon berindentasi secara rekursif dari struktur Tree hasil buatPohon().
function susunTeksPohon(node, awalanBaris, apakahTerakhir, adalahAkar) {
    const lokasi = cariLokasiById(node.id);
    let hasil = "";

    if (adalahAkar) {
        hasil = lokasi.nama + " (Akar)\n";
    } else {
        const sambungan = apakahTerakhir ? "└─ " : "├─ ";
        hasil = awalanBaris + sambungan + lokasi.nama + "\n";
    }

    // Siapkan indentasi untuk semua anak dari node ini
    let awalanAnak = awalanBaris;
    if (!adalahAkar) {
        awalanAnak = awalanBaris + (apakahTerakhir ? "   " : "│  ");
    }

    for (let i = 0; i < node.anak.length; i++) {
        const anakTerakhir = (i === node.anak.length - 1);
        hasil = hasil + susunTeksPohon(node.anak[i], awalanAnak, anakTerakhir, false);
    }

    return hasil;
}

// Membangun Tree BFS dari titik awal lalu menampilkannya berindentasi di panel Mode Belajar.
function tampilkanPohonBFS() {
    hentikanAnimasiBelajar();
    perbaruiTampilanMarker();
    perbaruiTombolBelajarAktif(tombolPohon);

    const titikMulai = ambilTitikMulaiBelajar();
    const lokasiMulai = cariLokasiById(titikMulai);
    const pohon = buatPohon(graphKampus, titikMulai);

    wadahHasilBelajar.hidden = false;
    teksUrutanBelajar.hidden = true;
    tampilanPohon.hidden = false;

    judulHasilBelajar.textContent = "Struktur Tree (BFS) dari " + lokasiMulai.nama;
    if (pohon !== null) {
        tampilanPohon.textContent = susunTeksPohon(pohon, "", true, true);
    } else {
        tampilanPohon.textContent = "Pohon tidak dapat dibuat.";
    }
}

tombolBfs.addEventListener("click", function () {
    jalankanAnimasiPenelusuran("bfs");
});

tombolDfs.addEventListener("click", function () {
    jalankanAnimasiPenelusuran("dfs");
});

tombolPohon.addEventListener("click", tampilkanPohonBFS);

// --- BAGIAN ANIMASI KENDARAAN (TAHAP 9) ---

// Menghentikan animasi kendaraan yang sedang berjalan dan menghapus ikonnya dari peta.
function hentikanAnimasiKendaraan() {
    if (timerAnimasiKendaraan !== null) {
        clearInterval(timerAnimasiKendaraan);
        timerAnimasiKendaraan = null;
    }

    if (markerKendaraan !== null) {
        peta.removeLayer(markerKendaraan);
        markerKendaraan = null;
    }
}

// Menggabungkan seluruh node jalur dari semua ruas menjadi satu daftar koordinat berurutan.
function kumpulkanTitikLintasan(hasilRute) {
    const titikLintasan = [];

    for (let i = 0; i < hasilRute.ruas.length; i++) {
        const jalurRuas = hasilRute.ruas[i].jalur;

        for (let j = 0; j < jalurRuas.length; j++) {
            // Lewati titik pertama ruas ke-2 dst. karena sama persis dengan titik akhir ruas sebelumnya
            if (i > 0 && j === 0) {
                continue;
            }

            const lokasi = cariLokasiById(jalurRuas[j]);
            if (lokasi !== null) {
                titikLintasan.push([lokasi.lat, lokasi.lng]);
            }
        }
    }

    return titikLintasan;
}

// Menggerakkan ikon kendaraan secara halus di sepanjang rute menggunakan interpolasi linear.
function mulaiAnimasiKendaraan(hasilRute) {
    hentikanAnimasiKendaraan();

    const titikLintasan = kumpulkanTitikLintasan(hasilRute);
    if (titikLintasan.length < 2) {
        return;
    }

    const ikonKendaraan = L.divIcon({
        className: "pembungkus-ikon-kosong",
        html: '<div class="marker-kendaraan">🛵</div>',
        iconSize: [34, 34],
        iconAnchor: [17, 17]
    });

    markerKendaraan = L.marker(titikLintasan[0], {
        icon: ikonKendaraan,
        zIndexOffset: 2000,
        interactive: false
    }).addTo(peta);

    let indeksSegmen = 0;
    let langkahDiSegmen = 0;

    // Hitung jumlah langkah per segmen agar kecepatan kendaraan terasa seragam di jalan pendek maupun panjang
    function hitungLangkahSegmen(titikA, titikB) {
        const jarakMeter = hitungJarakMeter(titikA[0], titikA[1], titikB[0], titikB[1]);
        return Math.max(15, Math.round(jarakMeter / 6));
    }

    let jumlahLangkah = hitungLangkahSegmen(titikLintasan[0], titikLintasan[1]);

    timerAnimasiKendaraan = setInterval(function () {
        if (indeksSegmen >= titikLintasan.length - 1) {
            clearInterval(timerAnimasiKendaraan);
            timerAnimasiKendaraan = null;
            return;
        }

        const titikA = titikLintasan[indeksSegmen];
        const titikB = titikLintasan[indeksSegmen + 1];

        langkahDiSegmen = langkahDiSegmen + 1;
        const kemajuan = langkahDiSegmen / jumlahLangkah;

        // Interpolasi linear: menghitung koordinat di antara titikA dan titikB sesuai nilai kemajuan (0..1)
        const latBaru = titikA[0] + (titikB[0] - titikA[0]) * kemajuan;
        const lngBaru = titikA[1] + (titikB[1] - titikA[1]) * kemajuan;

        markerKendaraan.setLatLng([latBaru, lngBaru]);

        // Jika segmen saat ini sudah sampai tujuan, pindah ke segmen berikutnya
        if (langkahDiSegmen >= jumlahLangkah) {
            indeksSegmen = indeksSegmen + 1;
            langkahDiSegmen = 0;

            if (indeksSegmen < titikLintasan.length - 1) {
                jumlahLangkah = hitungLangkahSegmen(
                    titikLintasan[indeksSegmen],
                    titikLintasan[indeksSegmen + 1]
                );
            }
        }
    }, 30);
}

// Memastikan ukuran peta Leaflet menyesuaikan ulang otomatis saat ukuran jendela atau orientasi HP berubah.
window.addEventListener("resize", function () {
    peta.invalidateSize();
});

// Menjalankan penggambaran awal saat halaman selesai dimuat.
gambarSemuaJalan();
gambarSemuaMarker();

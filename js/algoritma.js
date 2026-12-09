// File algoritma.js berisi seluruh logika algoritma Graph dan Tree.
// Aturan penting: tidak boleh ada kode tampilan (DOM / Leaflet) di file ini.

// 1. Menghitung jarak lurus antara dua titik koordinat (dalam satuan meter) memakai rumus Haversine.
// Rumus Haversine dipakai karena bumi berbentuk bola (melengkung), bukan bidang datar.
function hitungJarakMeter(lat1, lng1, lat2, lng2) {
    // Langkah 1: Tetapkan jari-jari rata-rata bumi dalam satuan meter
    const jariJariBumi = 6371000;

    // Langkah 2: Ubah satuan derajat menjadi radian karena fungsi Math.sin/cos memakai radian
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLng = (lng2 - lng1) * (Math.PI / 180);
    const lat1Rad = lat1 * (Math.PI / 180);
    const lat2Rad = lat2 * (Math.PI / 180);

    // Langkah 3: Hitung komponen sudut tengah (rumus inti Haversine)
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1Rad) * Math.cos(lat2Rad) *
        Math.sin(dLng / 2) * Math.sin(dLng / 2);

    // Langkah 4: Ubah nilai 'a' menjadi sudut radian antara kedua titik
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    // Langkah 5: Kalikan sudut dengan jari-jari bumi, lalu bulatkan ke meter terdekat
    const jarak = jariJariBumi * c;
    return Math.round(jarak);
}

// 2. Mengubah daftar lokasi dan daftar jalan menjadi struktur Adjacency List.
// Contoh hasil: { perpus: [{ ke: "rektorat", jarak: 118 }, ...], ... }
function buatGraph(lokasiList, jalanList) {
    // Jika dipanggil tanpa argumen (misalnya dari Console), pakai data global dari data.js
    if (lokasiList === undefined) {
        lokasiList = daftarLokasi;
    }
    if (jalanList === undefined) {
        jalanList = daftarJalan;
    }

    const graph = {};
    const kamusLokasi = {};

    // Langkah 1: Siapkan daftar tetangga kosong [] untuk setiap node, sekaligus simpan lookup koordinatnya
    for (let i = 0; i < lokasiList.length; i++) {
        const lokasi = lokasiList[i];
        graph[lokasi.id] = [];
        kamusLokasi[lokasi.id] = lokasi;
    }

    // Langkah 2: Baca setiap pasangan jalan, hitung panjangnya, lalu masukkan ke kedua arah
    for (let i = 0; i < jalanList.length; i++) {
        const idA = jalanList[i][0];
        const idB = jalanList[i][1];
        const lokasiA = kamusLokasi[idA];
        const lokasiB = kamusLokasi[idB];

        // Pastikan kedua ujung jalan memang terdaftar sebelum dihitung jaraknya
        if (lokasiA !== undefined && lokasiB !== undefined) {
            const jarak = hitungJarakMeter(
                lokasiA.lat,
                lokasiA.lng,
                lokasiB.lat,
                lokasiB.lng
            );

            // Karena jalan dua arah, A bertetangga dengan B dan B bertetangga dengan A
            graph[idA].push({ ke: idB, jarak: jarak });
            graph[idB].push({ ke: idA, jarak: jarak });
        }
    }

    return graph;
}

// 3. Breadth-First Search (BFS): menelusuri graph melebar lapis demi lapis memakai Queue.
// Mengembalikan array berisi urutan id node yang dikunjungi.
function bfs(graph, mulaiId) {
    // Jika node awal tidak ada di dalam graph, hentikan dan kembalikan daftar kosong
    if (graph[mulaiId] === undefined) {
        return [];
    }

    // Langkah 1: Siapkan antrean (queue), penanda node yang sudah dikunjungi, dan daftar hasil
    const antrean = [];
    const sudahDikunjungi = {};
    const hasilUrutan = [];

    // Langkah 2: Masukkan titik awal ke antrean dan langsung tandai agar tidak masuk antrean dua kali
    antrean.push(mulaiId);
    sudahDikunjungi[mulaiId] = true;

    // Langkah 3: Ulangi selama masih ada node yang menunggu di dalam antrean
    while (antrean.length > 0) {
        // Ambil elemen paling depan antrean (prinsip FIFO: First In, First Out)
        const nodeSekarang = antrean.shift();
        hasilUrutan.push(nodeSekarang);

        // Langkah 4: Periksa semua tetangga langsung dari nodeSekarang
        const daftarTetangga = graph[nodeSekarang];
        for (let i = 0; i < daftarTetangga.length; i++) {
            const idTetangga = daftarTetangga[i].ke;

            // Hanya masukkan ke antrean jika tetangga ini belum pernah dikunjungi sebelumnya
            if (!sudahDikunjungi[idTetangga]) {
                sudahDikunjungi[idTetangga] = true;
                antrean.push(idTetangga);
            }
        }
    }

    return hasilUrutan;
}

// 4. Depth-First Search (DFS): menelusuri graph sedalam mungkin per cabang memakai Rekursi.
// Mengembalikan array berisi urutan id node yang dikunjungi.
function dfs(graph, mulaiId) {
    if (graph[mulaiId] === undefined) {
        return [];
    }

    // Langkah 1: Siapkan penanda kunjungan dan array hasil di luar fungsi rekursif agar nilainya terjaga
    const sudahDikunjungi = {};
    const hasilUrutan = [];

    // Langkah 2: Fungsi rekursif internal untuk menyelam ke satu node dan cabang-cabangnya
    function telusuri(idNode) {
        // Tandai sudah dikunjungi di awal supaya tidak terjebak siklus bolak-balik
        sudahDikunjungi[idNode] = true;
        hasilUrutan.push(idNode);

        // Kunjungi satu per satu tetangga yang belum pernah disinggahi
        const daftarTetangga = graph[idNode];
        for (let i = 0; i < daftarTetangga.length; i++) {
            const idTetangga = daftarTetangga[i].ke;
            if (!sudahDikunjungi[idTetangga]) {
                telusuri(idTetangga);
            }
        }
    }

    // Langkah 3: Mulai rekursi dari titik awal
    telusuri(mulaiId);

    return hasilUrutan;
}

// 5. Mengecek apakah semua titik tujuan bisa dijangkau dari titik awal menggunakan BFS.
// Mengembalikan true jika semua tujuan terhubung, atau false jika ada minimal satu yang terputus.
function semuaTerhubung(graph, titikAwal, daftarTujuan) {
    if (graph[titikAwal] === undefined) {
        return false;
    }

    // Langkah 1: Jalankan BFS dari titik awal untuk mendapatkan seluruh node yang bisa dicapai
    const nodeTerjangkau = bfs(graph, titikAwal);

    // Langkah 2: Simpan daftar node terjangkau ke objek agar pengecekan per tujuan cepat
    const petaTerjangkau = {};
    for (let i = 0; i < nodeTerjangkau.length; i++) {
        petaTerjangkau[nodeTerjangkau[i]] = true;
    }

    // Langkah 3: Periksa setiap tujuan; jika ada satu saja yang tidak terjangkau, kembalikan false
    for (let i = 0; i < daftarTujuan.length; i++) {
        const idTujuan = daftarTujuan[i];
        if (!petaTerjangkau[idTujuan]) {
            return false;
        }
    }

    // Langkah 4: Semua tujuan lolos pengecekan, berarti semuanya terhubung
    return true;
}

// 6. Algoritma Dijkstra versi sederhana (tanpa heap, mencari jarak minimum dengan loop biasa).
// Mengembalikan objek { jarak, jalur } dari node asal ke node tujuan.
function dijkstra(graph, asal, tujuan) {
    // Jika asal atau tujuan tidak terdaftar di graph, kembalikan kondisi gagal
    if (graph[asal] === undefined || graph[tujuan] === undefined) {
        return { jarak: Infinity, jalur: [] };
    }

    // Ambil semua daftar nama id node yang ada di dalam graph
    const daftarNode = Object.keys(graph);

    // Tiga catatan utama algoritma Dijkstra:
    // - jarakTerpendek: jarak paling kecil yang sejauh ini ditemukan dari 'asal'
    // - nodeSebelumnya: node mana yang mengantar kita ke node ini (untuk menyusun jalur balik)
    // - sudahSelesai: apakah jarak terpendek ke node ini sudah pasti final
    const jarakTerpendek = {};
    const nodeSebelumnya = {};
    const sudahSelesai = {};

    // Langkah 1: Inisialisasi semua node dengan jarak tak hingga (Infinity) dan belum punya pendahulu
    for (let i = 0; i < daftarNode.length; i++) {
        const id = daftarNode[i];
        jarakTerpendek[id] = Infinity;
        nodeSebelumnya[id] = null;
        sudahSelesai[id] = false;
    }

    // Jarak dari node asal ke dirinya sendiri selalu 0
    jarakTerpendek[asal] = 0;

    // Langkah 2: Proses node satu per satu sampai tujuan ditemukan atau tidak ada node terjangkau lagi
    for (let langkah = 0; langkah < daftarNode.length; langkah++) {
        // Cari node yang belum selesai dan punya jarakTerpendek paling kecil memakai loop biasa
        let nodeTerdekat = null;
        let jarakMinimum = Infinity;

        for (let i = 0; i < daftarNode.length; i++) {
            const id = daftarNode[i];
            if (!sudahSelesai[id] && jarakTerpendek[id] < jarakMinimum) {
                jarakMinimum = jarakTerpendek[id];
                nodeTerdekat = id;
            }
        }

        // Jika tidak ada lagi node yang bisa dijangkau, hentikan perulangan
        if (nodeTerdekat === null) {
            break;
        }

        // Jika node dengan jarak paling kecil yang terpilih adalah tujuan,
        // berarti jarak terpendek menuju tujuan sudah pasti final (tidak mungkin ada jalur lebih pendek)
        if (nodeTerdekat === tujuan) {
            break;
        }

        // Tandai node ini selesai agar jaraknya tidak diubah-ubah lagi
        sudahSelesai[nodeTerdekat] = true;

        // Langkah 3 (Relaksasi): Cek apakah lewat nodeTerdekat memberi jarak lebih pendek ke tetangganya
        const daftarTetangga = graph[nodeTerdekat];
        for (let i = 0; i < daftarTetangga.length; i++) {
            const idTetangga = daftarTetangga[i].ke;
            const bobotJalan = daftarTetangga[i].jarak;

            if (!sudahSelesai[idTetangga]) {
                const jarakBaru = jarakTerpendek[nodeTerdekat] + bobotJalan;

                // Jika rute lewat nodeTerdekat lebih singkat daripada catatan sebelumnya, perbarui catatannya
                if (jarakBaru < jarakTerpendek[idTetangga]) {
                    jarakTerpendek[idTetangga] = jarakBaru;
                    nodeSebelumnya[idTetangga] = nodeTerdekat;
                }
            }
        }
    }

    // Jika jarak ke tujuan masih Infinity, berarti tujuan terputus dari asal
    if (jarakTerpendek[tujuan] === Infinity) {
        return { jarak: Infinity, jalur: [] };
    }

    // Langkah 4: Susun jalur dengan berjalan mundur dari 'tujuan' mengikuti catatan nodeSebelumnya
    const jalur = [];
    let posisi = tujuan;
    while (posisi !== null) {
        jalur.push(posisi);
        posisi = nodeSebelumnya[posisi];
    }

    // Karena tadi disusun mundur (tujuan -> ... -> asal), balikkan array agar urutannya asal -> ... -> tujuan
    jalur.reverse();

    return {
        jarak: jarakTerpendek[tujuan],
        jalur: jalur
    };
}

// 8. Fitur Wajib 1: Menghitung rute perjalanan persis sesuai urutan tujuan yang dimasukkan pengguna.
// Setiap ruas perjalanan dari satu titik ke titik berikutnya dicari jalur terpendeknya dengan Dijkstra.
// Mengembalikan { urutan: [...], ruas: [{ dari, ke, jarak, jalur }, ...], total }.
function ruteSesuaiUrutan(graph, titikAwal, daftarTujuan) {
    // Jika titik awal belum dipilih atau daftar tujuan kosong, kembalikan hasil kosong
    if (!titikAwal || !daftarTujuan || daftarTujuan.length === 0) {
        return { urutan: [], ruas: [], total: 0 };
    }

    // Pastikan seluruh tujuan memang bisa dicapai dari titik awal sebelum menyusun rute
    if (!semuaTerhubung(graph, titikAwal, daftarTujuan)) {
        return { urutan: [], ruas: [], total: Infinity };
    }

    const urutan = [titikAwal];
    const ruas = [];
    let total = 0;
    let posisiSekarang = titikAwal;

    // Kunjungi setiap tujuan secara berurutan sesuai isi array daftarTujuan
    for (let i = 0; i < daftarTujuan.length; i++) {
        const tujuanBerikutnya = daftarTujuan[i];
        const hasilDijkstra = dijkstra(graph, posisiSekarang, tujuanBerikutnya);

        // Pengaman jika ternyata salah satu ruas tidak punya jalur
        if (hasilDijkstra.jarak === Infinity) {
            return { urutan: [], ruas: [], total: Infinity };
        }

        ruas.push({
            dari: posisiSekarang,
            ke: tujuanBerikutnya,
            jarak: hasilDijkstra.jarak,
            jalur: hasilDijkstra.jalur
        });

        total = total + hasilDijkstra.jarak;
        urutan.push(tujuanBerikutnya);

        // Setelah sampai di tujuanBerikutnya, posisi perjalanan berikutnya dimulai dari titik ini
        posisiSekarang = tujuanBerikutnya;
    }

    return {
        urutan: urutan,
        ruas: ruas,
        total: total
    };
}

// 9. Fitur Wajib 2: Menghitung rute dengan strategi Greedy (Nearest Neighbor).
// Urutan input diabaikan. Dari posisi sekarang, algoritma selalu mencari tujuan yang BELUM dikunjungi
// yang jarak LEWAT JALAN-nya (hasil Dijkstra) paling dekat, lalu diulangi sampai semua tujuan habis.
// Mengembalikan format yang sama dengan ruteSesuaiUrutan: { urutan, ruas, total }.
function ruteGreedy(graph, titikAwal, daftarTujuan) {
    if (!titikAwal || !daftarTujuan || daftarTujuan.length === 0) {
        return { urutan: [], ruas: [], total: 0 };
    }

    if (!semuaTerhubung(graph, titikAwal, daftarTujuan)) {
        return { urutan: [], ruas: [], total: Infinity };
    }

    // Salin daftarTujuan ke array baru agar array pilihan asli pengguna tidak ikut berubah saat dihapus
    const belumDikunjungi = [];
    for (let i = 0; i < daftarTujuan.length; i++) {
        belumDikunjungi.push(daftarTujuan[i]);
    }

    const urutan = [titikAwal];
    const ruas = [];
    let total = 0;
    let posisiSekarang = titikAwal;

    // Ulangi selama masih ada tujuan yang belum dikunjungi
    while (belumDikunjungi.length > 0) {
        let indeksTerdekat = -1;
        let jarakTerdekat = Infinity;
        let hasilTerbaik = null;

        // Periksa satu per satu semua tujuan tersisa menggunakan jarak jalan (Dijkstra)
        for (let i = 0; i < belumDikunjungi.length; i++) {
            const kandidatTujuan = belumDikunjungi[i];
            const hasilKandidat = dijkstra(graph, posisiSekarang, kandidatTujuan);

            if (hasilKandidat.jarak < jarakTerdekat) {
                jarakTerdekat = hasilKandidat.jarak;
                indeksTerdekat = i;
                hasilTerbaik = hasilKandidat;
            }
        }

        // Pengaman jika tidak ada tujuan tersisa yang dapat dicapai
        if (indeksTerdekat === -1 || hasilTerbaik === null) {
            return { urutan: [], ruas: [], total: Infinity };
        }

        const tujuanTerpilih = belumDikunjungi[indeksTerdekat];

        ruas.push({
            dari: posisiSekarang,
            ke: tujuanTerpilih,
            jarak: hasilTerbaik.jarak,
            jalur: hasilTerbaik.jalur
        });

        total = total + hasilTerbaik.jarak;
        urutan.push(tujuanTerpilih);

        // Hapus tujuan yang sudah dikunjungi dari daftar sisa, lalu pindah posisi ke tujuan tersebut
        belumDikunjungi.splice(indeksTerdekat, 1);
        posisiSekarang = tujuanTerpilih;
    }

    return {
        urutan: urutan,
        ruas: ruas,
        total: total
    };
}

// 7. Membangun struktur data Tree (pohon) dari hasil penelusuran BFS mulai dari mulaiId.
// Setiap node di dalam pohon memiliki properti: { id, induk, anak: [...] }.
// Catatan: ditaruh di algoritma.js karena murni pengolahan struktur data tanpa kode tampilan.
function buatPohon(graph, mulaiId) {
    if (graph[mulaiId] === undefined) {
        return null;
    }

    // Langkah 1: Buat node akar (root) yang tidak punya induk (induk = null)
    const akar = {
        id: mulaiId,
        induk: null,
        anak: []
    };

    // Kamus pembantu agar dari id node kita bisa langsung mengambil objek node pohonnya
    const kamusNodePohon = {};
    kamusNodePohon[mulaiId] = akar;

    // Langkah 2: Siapkan antrean BFS dan penanda kunjungan
    const antrean = [mulaiId];
    const sudahDikunjungi = {};
    sudahDikunjungi[mulaiId] = true;

    // Langkah 3: Proses setiap node dalam antrean untuk menemukan anak-anaknya
    while (antrean.length > 0) {
        const idInduk = antrean.shift();
        const nodeInduk = kamusNodePohon[idInduk];
        const daftarTetangga = graph[idInduk];

        for (let i = 0; i < daftarTetangga.length; i++) {
            const idTetangga = daftarTetangga[i].ke;

            // Tetangga yang pertama kali ditemukan lewat idInduk menjadi anak dari nodeInduk
            if (!sudahDikunjungi[idTetangga]) {
                sudahDikunjungi[idTetangga] = true;

                const nodeAnak = {
                    id: idTetangga,
                    induk: idInduk,
                    anak: []
                };

                nodeInduk.anak.push(nodeAnak);
                kamusNodePohon[idTetangga] = nodeAnak;
                antrean.push(idTetangga);
            }
        }
    }

    return akar;
}

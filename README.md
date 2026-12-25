# Pengurutan Buku Berdasarkan Kategori pada Aplikasi Perpustakaan Digital Menggunakan Selection Sort (Iteratif) dan Quick Sort (Rekursif)

| Atribut               | Keterangan                                                                                              |
| :-------------------- | :------------------------------------------------------------------------------------------------------ |
| **Mata Kuliah**       | Analisis Kompleksitas Algoritma (CAK2BAB2)                                                              |
| **Kelas**             | SE-49-04                                                                                                |
| **Semester**          | Ganjil 2026/2027                                                                                        |
| **Topik Studi Kasus** | Fitur Urutkan Buku berdasarkan Kategori (Aplikasi Perpustakaan Digital)                                 |
| **Dataset**           | Books Dataset (Kaggle — `elvinrustam/books-dataset`)                                                    |
| **Nama Repositori**   | `VirgoWonAlkhair_SE-49-04_DigitalLibraryBookSorting`                                                    |
| **Live Demo**         | [virgo-won-alkhair-se-49-04-digital.vercel.app](https://virgo-won-alkhair-se-49-04-digital.vercel.app/) |

Proyek ini disusun untuk memenuhi Tugas Besar mata kuliah **Analisis Kompleksitas Algoritma**. Aplikasi web yang dikembangkan mensimulasikan fitur pengelompokan katalog perpustakaan digital berdasarkan atribut `Category` dari **Books Dataset** (~103.063 baris buku). Fokus utama proyek adalah mengimplementasikan serta membandingkan secara teoritis dan empiris dua algoritma pengurutan buatan sendiri — **Selection Sort (Iteratif)** dan **Quick Sort 3-Way Partitioning (Rekursif)** — yang terintegrasi melalui satu kontrak bersama berbasis **Strategy Pattern**.

---

## Anggota Kelompok

| Nama Lengkap                     |      NIM       |     Peran      |
| :------------------------------- | :------------: | :------------: |
| **Virgo Won Al-Khair**           | `103022500035` | Ketua Kelompok |
| **Fadhlurrohman Adhwaa Nugroho** | `103022500123` |    Anggota     |

---

## Latar Belakang & Studi Kasus

Pada sistem perpustakaan digital berskala besar, katalog buku dapat mencakup puluhan hingga ratusan ribu entri dengan kategori yang beragam. Tanpa mekanisme pengurutan yang terstruktur, pustakawan akan menghabiskan waktu lebih lama untuk mengelompokkan koleksi atau memverifikasi distribusi buku per kategori.

Melalui proyek ini, dibangun aplikasi web perpustakaan digital yang sekaligus berfungsi sebagai alat eksperimen untuk membandingkan:

1. **Selection Sort (Iteratif)** — algoritma berbasis pemindaian berulang yang sederhana namun memiliki kompleksitas kuadratik $O(n^2)$ di seluruh kondisi.
2. **Quick Sort (Rekursif, 3-Way Partitioning)** — algoritma _Divide and Conquer_ dengan kompleksitas waktu rata-rata $\Theta(n \log n)$, serta kompleksitas $\Theta(n)$ ketika seluruh elemen memiliki kategori yang sama. Algoritma ini tetap memiliki potensi kompleksitas waktu terburuk $\Theta(n^2)$ ketika pivot menghasilkan partisi yang sangat tidak seimbang.

### User Story

> _"Sebagai pustakawan digital, saya ingin mengurutkan daftar buku berdasarkan kategori, sehingga saya bisa menampilkan buku terkelompok rapi per kategori."_

### Rincian Dataset

- **Nama Dataset:** Books Dataset
- **Sumber:** [Kaggle — Books Dataset (`elvinrustam/books-dataset`)](https://www.kaggle.com/datasets/elvinrustam/books-dataset)
- **Lokasi Lokal:** `public/data/books.csv`
- **Jumlah Baris:** **103.063 entri buku** (1 baris header + 103.063 data)
- **Kolom yang Tersedia pada CSV:** `Title`, `Authors`, `Description`, `Category`, `Publisher`, `Price Starting With ($)`, `Publish Date (Month)`, `Publish Date (Year)`.
- **Kolom Kunci Pengurutan:** `Category` (diurutkan menaik / _ascending_ A–Z menggunakan perbandingan string _case-insensitive_).
- **Kolom Pendukung Tampilan:** `Title`, `Authors`, `Publisher`, dan informasi pendukung relevan lainnya pada tabel buku.
- **Pengambilan Data Uji:** Seluruh skenario pengujian mengambil potongan data asli dari `books.csv` tanpa membuat data acak sintetis dari luar dataset.

### Pengolahan Dataset (_Preprocessing_)

File `public/data/books.csv` yang digunakan aplikasi telah melalui tahap persiapan data agar konsisten selama pengurutan dan pengujian:

1. **Sumber Data Awal:** Berasal dari **Books Dataset** di Kaggle (`elvinrustam/books-dataset`).
2. **Penanganan Nilai Kategori Kosong:** Baris buku yang tidak memiliki nilai `Category` diisi dengan label `"Tidak diketahui"` agar seluruh entri tetap dapat dikelompokkan dan dibandingkan secara seragam.
3. **Normalisasi Penulisan Kategori:** Format beberapa nilai kategori dirapikan/dinormalisasi untuk menghindari ketidakkonsistenan penulisan saat dibandingkan secara leksikografis.
4. **Jumlah Data Akhir:** Dataset akhir setelah pengolahan memiliki **103.063 entri buku**.
5. **Tujuan Preprocessing:** Menjaga konsistensi atribut kunci `Category` sehingga perbandingan performa antara Selection Sort dan Quick Sort berjalan adil dan hasil pengelompokan rapi.

### Fitur Aplikasi Web

- **Pemilihan Mode Algoritma:** Pengguna dapat berpindah antara **Selection Sort (Iteratif)** dan **Quick Sort (Rekursif)** secara dinamis.
- **Pengaturan Ukuran Input & Batas Tampilan Tabel:** Pengguna menentukan jumlah buku (`n`) yang hendak diurutkan serta jumlah baris tabel yang ditampilkan.
- **Pengukuran Performa Real-Time:** Setiap proses pengurutan langsung menampilkan **waktu eksekusi (`ms`)** hasil pengukuran `performance.now()` dan **jumlah perbandingan** elemen.
- **Halaman Performa Benchmark:** Visualisasi interaktif menggunakan `recharts` yang memuat grafik perbandingan waktu eksekusi dan jumlah perbandingan berdasarkan file `public/data/benchmark-results.csv`.
- **Implementasi Murni Tanpa Sort Bawaan:** Tidak menggunakan `Array.prototype.sort()` pada kedua algoritma pengurutan.

---

## Algoritma yang Digunakan & Kontrak Strategy Pattern

### 1. Selection Sort (Iteratif) — `src/algorithms/selectionSort.js`

Selection Sort membagi salinan array `[...books]` menjadi dua bagian: segmen terurut di kiri dan segmen belum terurut di kanan. Pada setiap iterasi luar `i` (`0` hingga `n - 2`), iterasi dalam `j` (`i + 1` hingga `n - 1`) memindai seluruh sisa elemen untuk menemukan indeks kategori terkecil (`minIndex`) menggunakan `localeCompare('en', { sensitivity: 'base' })`. Jika `minIndex !== i`, elemen pada posisi `i` dan `minIndex` ditukar.

- **Relevansi:** Berfungsi sebagai _baseline_ iteratif yang mudah dipahami. Cocok untuk mendemonstrasikan karakteristik algoritma _non-adaptive_ yang jumlah perbandingannya tidak terpengaruh oleh tingkat keterurutan awal katalog buku.

### 2. Quick Sort (Rekursif, 3-Way Partitioning) — `src/algorithms/quickSort.js`

Quick Sort menerapkan strategi _Divide and Conquer_ secara rekursif dengan varian **3-Way Partitioning** (_Dutch National Flag_) dan **pivot elemen terakhir (`result[high]`)**:

1. Menentukan `pivot = result[high]`.
2. Mempartisi rentang `[low, high]` menjadi tiga zona:
   - `< pivot` pada indeks `low .. less - 1`
   - `== pivot` pada indeks `less .. greater`
   - `> pivot` pada indeks `greater + 1 .. high`
3. Melakukan pemanggilan rekursif hanya pada zona `< pivot` (`sort(low, less - 1)`) dan `> pivot` (`sort(greater + 1, high)`).

- **Relevansi:** Atribut `Category` pada katalog buku umumnya memiliki **banyak nilai duplikat** (ratusan buku berada dalam kategori yang sama). Dengan 3-way partitioning, seluruh elemen yang sama dengan pivot langsung terkumpul di tengah dan tidak ikut direkursikan kembali.

### 3. Strategy Pattern — `src/services/sortingStrategy.js`

Agar kedua algoritma dapat dipertukarkan tanpa mengubah kode antarmuka maupun pemanggil, keduanya diekspos melalui satu kontrak seragam `sortingStrategies` dan fungsi eksekusi `sortBooks(books, algorithm)`:

```javascript
export const sortingStrategies = {
  selection: {
    name: "Selection Sort",
    execute: selectionSort,
  },
  quick: {
    name: "Quick Sort",
    execute: quickSort,
  },
};
```

Pengukuran `performance.now()` ditempatkan tepat sebelum dan sesudah pemanggilan `strategy.execute(books)`, sehingga durasi yang dilaporkan murni merupakan waktu eksekusi algoritma.

---

## Struktur Direktori

```text
VirgoWonAlkhair_SE-49-04_DigitalLibraryBookSorting/
├── public/
│   └── data/
│       ├── books.csv               # Dataset asli Books Dataset (Kaggle)
│       └── benchmark-results.csv   # Luaran data pengujian empiris
├── screenshots/                    # Screenshot aplikasi & grafik untuk README
│   ├── 01-digital-library.png      # Tampilan awal halaman Digital Library
│   ├── 02-sorted-books.png         # Hasil pengurutan berdasarkan Category
│   └── 03-benchmark-chart.png      # Grafik perbandingan pada tab Performa Benchmark
├── src/
│   ├── algorithms/
│   │   ├── selectionSort.js        # Selection Sort (iteratif)
│   │   ├── quickSort.js            # Quick Sort 3-Way Partitioning (rekursif)
│   │   └── testSort.js             # Pengujian unit kebenaran sort
│   ├── benchmark/
│   │   ├── runBenchmark.js         # Skrip benchmark CLI (6 ukuran input, 3 skenario)
│   │   ├── testCases.js            # Pembentuk Best, Average, dan Worst Case
│   │   └── validateSort.js         # Verifikasi hasil terurut & integritas data
│   ├── components/
│   │   ├── AlgorithmSelector.jsx   # Pilihan algoritma & input ukuran data
│   │   ├── BookTable.jsx           # Tabel katalog buku
│   │   └── PerformanceCharts.jsx   # Visualisasi grafik Recharts
│   ├── services/
│   │   ├── bookService.js          # Pembaca & parser CSV dengan Papa Parse
│   │   ├── benchmarkService.js     # Loader data benchmark-results.csv
│   │   └── sortingStrategy.js      # Interface Strategy Pattern + timer presisi tinggi
│   ├── App.jsx                     # Komponen utama & navigasi halaman
│   ├── index.css                   # Styling Tailwind CSS
│   └── main.jsx                    # Entry point React
├── package.json
└── README.md
```

---

## Panduan Instalasi & Cara Menjalankan

- **Teknologi:** React 19, Vite 8, Tailwind CSS 4, Recharts, Papa Parse, Node.js (ESM).
- **Prasyarat:** Node.js v20.19+ atau v22.12+, dan npm.

1. **Clone repositori:**
   ```bash
   git clone https://github.com/itsmecimol/VirgoWonAlkhair_SE-49-04_DigitalLibraryBookSorting.git
   cd VirgoWonAlkhair_SE-49-04_DigitalLibraryBookSorting
   ```
2. **Instal seluruh dependensi:**
   ```bash
   npm install
   ```
3. **Jalankan server pengembangan lokal:**
   ```bash
   npm run dev
   ```
   Akses aplikasi di peramban melalui URL yang ditampilkan di terminal (default: `http://localhost:5173`).
4. **Menjalankan benchmark ulang (opsional):**
   ```bash
   npm run benchmark
   ```
   Perintah ini menjalankan `src/benchmark/runBenchmark.js`, memvalidasi kebenaran tiap hasil dengan `validateSortedBooks`, lalu memperbarui `public/data/benchmark-results.csv`.
5. **Build produksi (opsional):**
   ```bash
   npm run build
   npm run preview
   ```

---

## Screenshot Aplikasi

### 1. Halaman Utama (Digital Library)

![Tampilan Awal Digital Library](screenshots/01-digital-library.png)

Menampilkan daftar awal buku dari `books.csv`, navigasi antara tab **Digital Library** dan **Performa Benchmark**, pemilih algoritma (Selection Sort / Quick Sort), kolom jumlah buku yang akan diurutkan, serta tombol eksekusi dan reset.

### 2. Hasil Pengurutan Buku Berdasarkan Kategori

![Hasil Pengurutan Berdasarkan Kategori](screenshots/02-sorted-books.png)

Menampilkan hasil pengurutan ascending (`A–Z`) pada kolom `Category` beserta kartu metrik yang memperlihatkan nama algoritma aktif, **waktu eksekusi (`ms`)**, dan **jumlah perbandingan** elemen.

---

## Metodologi Pengujian

Pengujian otomatis dilakukan melalui skrip `src/benchmark/runBenchmark.js` dengan parameter berikut:

- **Alat ukur waktu:**
  - **Benchmark CLI (`npm run benchmark`):** menggunakan `performance.now()` dari modul bawaan Node.js (`node:perf_hooks`). Seluruh angka pada tabel dan grafik eksperimen di bawah ini berasal dari benchmark CLI.
  - **Aplikasi Web (interaktif):** menggunakan **Performance API browser** (`window.performance.now()` di `src/services/sortingStrategy.js`), sehingga waktu eksekusi di browser dapat sedikit berbeda dengan hasil CLI akibat perbedaan lingkungan runtime.
- **Ruang lingkup pengukuran:** Timer hanya membungkus pemanggilan `sortFunction(books)`. Proses pembacaan CSV serta validasi `validateSortedBooks()` dilakukan **di luar** rentang pengukuran waktu.
- **Variasi ukuran input (`n`):** **6 ukuran** dalam rentang `100` s.d. `1.000`, yaitu:
  `n = [100, 200, 300, 500, 700, 1000]`
- **Pengulangan:** Setiap pengukuran diulang sebanyak `REPEAT = 3` kali dan diambil rata-ratanya.

### Definisi Skenario Pengujian (`src/benchmark/testCases.js`)

- **Best Case:** Mengambil `n` buku dari **satu kategori yang sama** (untuk melihat efisiensi _3-way partitioning_ saat seluruh kunci bernilai identik).
- **Average Case:** Mengacak potongan `n` buku asli menggunakan _Fisher-Yates Shuffle_ sebanyak `RANDOM_SAMPLES = 10` sampel acak berbeda, lalu merata-ratakan hasil pengukuran.
- **Worst Case (Z–A):** Mengurutkan potongan `n` buku secara menurun (_descending_ `Z–A`). Karena pivot Quick Sort berada pada elemen terakhir (`result[high]`), data terurut memicu partisi yang sangat tidak seimbang.

### Mekanisme Pengujian yang Adil

Agar perbandingan kedua algoritma bersifat objektif dan setara, pengujian menerapkan aturan berikut:

- **Data Awal Identik:** Pada setiap ukuran input dan skenario, Selection Sort maupun Quick Sort menerima potongan array input yang sama persis.
- **Aturan Pembanding Seragam:** Keduanya membandingkan kolom `Category` dengan fungsi dan opsi yang sama, yaitu `localeCompare('en', { sensitivity: 'base' })`.
- **Immutability Input:** Kedua algoritma menyalin input terlebih dahulu (`const result = [...books]`), sehingga eksekusi satu algoritma tidak mengubah urutan data asli yang dipakai oleh algoritma berikutnya.
- **Isolasi Pengukuran Waktu:** Pembacaan CSV (`Papa.parse`), pembentukan skenario uji, dan validasi hasil tidak ikut masuk dalam rentang waktu pengukuran `performance.now()`.

### Validasi Hasil Pengurutan (`src/benchmark/validateSort.js`)

Setiap kali pengurutan selesai pada benchmark CLI, fungsi `validateSortedBooks(originalBooks, sortedBooks)` dijalankan di luar pengukuran waktu untuk memastikan kebenaran keluaran melalui dua jenis pemeriksaan:

1. **Data Integrity:** Memeriksa bahwa jumlah buku tidak berubah (`originalBooks.length === sortedBooks.length`), lalu menggunakan struktur `Map` berbasis referensi objek buku untuk memastikan tidak ada buku yang hilang, bertambah, atau tergantikan selama proses pengurutan.
2. **Sortedness:** Memeriksa seluruh pasangan elemen berurutan (`i` dan `i + 1`) menggunakan `localeCompare('en', { sensitivity: 'base' })` agar memastikan seluruh kategori telah terurut menaik (_ascending_ `A–Z`).

---

## Analisis Kompleksitas Teoritis

### Ringkasan Kelas Kompleksitas

| Algoritma              | Paradigma                     |   Best Case   |    Average Case    |    Worst Case     | Kompleksitas Ruang                                                                                             |
| :--------------------- | :---------------------------- | :-----------: | :----------------: | :---------------: | :------------------------------------------------------------------------------------------------------------- |
| **Selection Sort**     | Iteratif                      | $\Theta(n^2)$ |   $\Theta(n^2)$    |   $\Theta(n^2)$   | $O(1)$ algoritma; **$O(n)$** termasuk salinan array (`[...books]`)                                             |
| **Quick Sort (3-Way)** | Rekursif (_Divide & Conquer_) | $\Theta(n)$\* | $\Theta(n \log n)$ | $\Theta(n^2)$\*\* | $O(\log n)$ rata-rata / $O(n)$ terburuk (_stack_ rekursi), serta **$O(n)$** untuk salinan array (`[...books]`) |

_\*Pada varian 3-Way Partitioning, input dengan seluruh elemen bernilai sama diselesaikan dalam satu lintasan partisi sehingga menghasilkan kompleksitas linear $\Theta(n)$._

_\*\*Terjadi ketika pivot selalu menghasilkan pembagian kelompok data yang sangat tidak seimbang, dengan asumsi elemen memiliki nilai yang berbeda._

### Penurunan Matematis

#### 1. Selection Sort (Iteratif)

Operasi dasar adalah perbandingan kategori `currentCategory.localeCompare(minCategory)` di dalam dua perulangan bersarang. Karena tidak memiliki kondisi berhenti dini (_early exit_), jumlah perbandingan selalu tetap untuk semua skenario:

$$
C(n) = \sum_{i=0}^{n-2} \sum_{j=i+1}^{n-1} 1 = \sum_{i=0}^{n-2} (n - 1 - i) = \sum_{k=1}^{n-1} k = \frac{n(n-1)}{2} \in \Theta(n^2)
$$

_Verifikasi teoritis:_

- $n = 100 \Rightarrow \frac{100 \times 99}{2} = 4.950$ perbandingan.
- $n = 500 \Rightarrow \frac{500 \times 499}{2} = 124.750$ perbandingan.
- $n = 1000 \Rightarrow \frac{1000 \times 999}{2} = 499.500$ perbandingan.

#### 2. Quick Sort 3-Way Partitioning (Rekursif)

- **Best Case (seluruh kategori sama):** Partisi tunggal memindai `n` elemen (`current = low` hingga `high`), seluruh elemen masuk ke zona `== pivot`, dan tidak ada pemanggilan rekursif lanjutan:
  $$C_{\text{best}}(n) = n \in \Theta(n)$$
- **Average Case (partisi relatif seimbang):** Membagi sub-masalah menjadi dua bagian proporsional dengan biaya partisi linear:
  $$T(n) = 2T\left(\frac{n}{2}\right) + n \implies T(n) \in \Theta(n \log n)$$
  _(berdasarkan Master Theorem dengan $a = 2, b = 2, d = 1 \Rightarrow a = b^d$)._
- **Worst Case (partisi tidak seimbang akibat pivot ekstrem):** Apabila elemen terkecil/terbesar selalu terpilih sebagai pivot tanpa banyak duplikat di sekelilingnya, ukuran sub-masalah hanya berkurang 1 per level:
  $$T(n) = T(n - 1) + n \implies T(n) = \frac{n(n+1)}{2} \in O(n^2)$$

---

## Hasil Pengujian Empiris & Grafik

Seluruh angka di bawah ini diambil langsung dari file `public/data/benchmark-results.csv` (status validasi seluruh baris: **VALID**).

### 1. Best Case (Seluruh Buku Berkategori Sama)

| Ukuran Data (`n`) | Waktu Selection (ms) | Perbandingan Selection | Waktu Quick Sort (ms) | Perbandingan Quick Sort | Percepatan Quick Sort |
| :---------------: | :------------------: | :--------------------: | :-------------------: | :---------------------: | :-------------------: |
|        100        |       42.4436        |        4,950.00        |        0.7465         |         100.00          |      **56.86x**       |
|        200        |       142.8437       |       19,900.00        |        1.2653         |         200.00          |      **112.89x**      |
|        300        |       327.4306       |       44,850.00        |        2.1243         |         300.00          |      **154.14x**      |
|        500        |       812.8340       |       124,750.00       |        3.5939         |         500.00          |      **226.17x**      |
|        700        |      1,726.2036      |       244,650.00       |        4.9857         |         700.00          |      **346.23x**      |
|       1000        |      3,491.8673      |       499,500.00       |        6.9996         |        1,000.00         |      **498.87x**      |

### 2. Average Case (Rata-rata 10 Sampel Acak)

| Ukuran Data (`n`) | Waktu Selection (ms) | Perbandingan Selection | Waktu Quick Sort (ms) | Perbandingan Quick Sort | Percepatan Quick Sort |
| :---------------: | :------------------: | :--------------------: | :-------------------: | :---------------------: | :-------------------: |
|        100        |       38.3802        |        4,950.00        |        3.9821         |         506.20          |       **9.64x**       |
|        200        |       154.9977       |       19,900.00        |        8.8377         |        1,207.00         |      **17.54x**       |
|        300        |       327.9090       |       44,850.00        |        15.4208        |        1,817.50         |      **21.26x**       |
|        500        |       897.2602       |       124,750.00       |        25.5151        |        3,328.30         |      **35.17x**       |
|        700        |      1,729.1862      |       244,650.00       |        31.3868        |        4,736.20         |      **55.09x**       |
|       1000        |      3,471.5170      |       499,500.00       |        53.5299        |        7,362.20         |      **64.85x**       |

### 3. Worst Case (Data Terurut Terbalik Z–A)

| Ukuran Data (`n`) | Waktu Selection (ms) | Perbandingan Selection | Waktu Quick Sort (ms) | Perbandingan Quick Sort | Percepatan Quick Sort |
| :---------------: | :------------------: | :--------------------: | :-------------------: | :---------------------: | :-------------------: |
|        100        |       33.9304        |        4,950.00        |        18.8493        |        2,539.00         |       **1.80x**       |
|        200        |       137.6170       |       19,900.00        |        62.9203        |        8,943.00         |       **2.19x**       |
|        300        |       312.9399       |       44,850.00        |       159.6941        |        18,896.00        |       **1.96x**       |
|        500        |       951.2069       |       124,750.00       |       360.6291        |        46,506.00        |       **2.64x**       |
|        700        |      1,743.2553      |       244,650.00       |       555.9899        |        80,590.00        |       **3.14x**       |
|       1000        |      3,437.7388      |       499,500.00       |      1,165.0134       |       156,730.00        |       **2.95x**       |

### Grafik Perbandingan Running Time

![Grafik Perbandingan Running Time](screenshots/03-benchmark-chart.png)

_Visualisasi dari tab **Performa Benchmark** pada aplikasi web yang menampilkan perbandingan waktu eksekusi (`ms`) dan jumlah perbandingan terhadap ukuran input (`n = 100` hingga `1000`) untuk seluruh skenario._

---

## Pembahasan & Kesesuaian Hasil Empiris dengan Teori

1. **Perilaku Selection Sort yang Konstan di Semua Skenario**
   Pada `n = 1000`, waktu eksekusi Selection Sort hampir identik di ketiga skenario: **3,491.87 ms** (_Best Case_), **3,471.52 ms** (_Average Case_), dan **3,437.74 ms** (_Worst Case_). Jumlah perbandingannya pun tepat sama di setiap ukuran data (`4,950` hingga `499,500`), cocok 100% dengan rumus $\frac{n(n-1)}{2}$. Hal ini membuktikan bahwa Selection Sort bersifat _non-adaptive_ karena selalu memindai sisa array tanpa peduli kondisi awal data.

2. **Keunggulan Tajam Quick Sort 3-Way pada Best Case dan Average Case**
   - Pada _Best Case_, jumlah perbandingan Quick Sort tepat sama dengan $n$ (`100` hingga `1,000`), dan waktu eksekusinya meningkat sangat landai dari `0.7465 ms` ke `6.9996 ms` (**498.87x lebih cepat** dari Selection Sort pada `n = 1000`).
   - Pada _Average Case_, Quick Sort hanya memerlukan rata-rata `7,362.20` perbandingan (`53.5299 ms`) pada `n = 1000` — menghemat **98.53%** jumlah perbandingan dibanding Selection Sort (`499,500`) dan **64.85x lebih cepat**.

3. **Degradasi Quick Sort pada Worst Case (Z–A)**
   Karena pivot menggunakan elemen terakhir (`result[high]`), input yang sudah terurut menurun (`Z–A`) membuat partisi sangat timpang. Di `n = 1000`, perbandingan Quick Sort melonjak menjadi `156,730` dengan waktu `1,165.0134 ms` (**21.76x lebih lambat** dibanding _Average Case_-nya sendiri). Meski demikian, performa ini masih **2.95x lebih cepat** dibanding Selection Sort karena _3-way partitioning_ tetap berhasil mengelompokkan kategori duplikat.

4. **Pengaruh Biaya Operasi `localeCompare`**
   Waktu eksekusi absolut dalam ratusan hingga ribuan milidetik (untuk `n = 1000`) terutama dipengaruhi oleh pemanggilan `String.prototype.localeCompare()` yang relatif berat dibandingkan perbandingan kode karakter biasa (`<` / `>`). Namun karena kedua algoritma menggunakan mekanisme pembandingan yang sama, perbandingan rasio pertumbuhan antara keduanya tetap adil dan valid.

---

## Keterbatasan Pengujian

Beberapa batasan pada eksperimen yang dilakukan perlu diperhatikan saat menafsirkan hasil:

- **Atribut Tunggal:** Pengujian dan pengurutan hanya berfokus pada atribut `Category`, belum menguji pengurutan multi-kolom (misalnya `Category` lalu `Title`).
- **Batas Ukuran Input:** Pengujian benchmark CLI dibatasi hingga maksimum `n = 1.000` buku (meskipun dataset memiliki 103.063 entri).
- **Pengaruh Perangkat & Runtime:** Waktu eksekusi aktual dapat bervariasi antar perangkat karena beban sistem operasi, spesifikasi CPU/RAM, dan optimasi _engine_ JavaScript (V8) pada Node.js maupun browser.
- **Sensitivitas Pivot Quick Sort:** Implementasi Quick Sort saat ini menggunakan pivot elemen terakhir (`result[high]`), sehingga performanya sensitif terhadap pola urutan input (terutama data yang sudah terurut menurun `Z–A`).
- **Keterikatan Dataset:** Hasil empiris merepresentasikan distribusi kategori pada **Books Dataset** yang digunakan (dengan tingkat duplikasi kategori tertentu), bukan seluruh karakteristik dataset yang mungkin ditemui.

---

## Mini ADR (Architecture Decision Record)

- **Status:** Accepted
- **Topik:** Pemilihan algoritma pengurutan kategori buku untuk lingkungan produksi aplikasi perpustakaan digital.
- **Konteks:** Baik Selection Sort maupun Quick Sort sama-sama memiliki kompleksitas kasus terburuk $O(n^2)$. Aplikasi harus mampu mengurutkan katalog buku berukuran ratusan hingga ribuan entri secara responsif melalui antarmuka Strategy Pattern.

### Keputusan

**Quick Sort (3-Way Partitioning)** dipilih sebagai algoritma utama untuk kebutuhan produksi, sedangkan Selection Sort tetap dipertahankan di balik kontrak `sortingStrategies` sebagai pembanding edukasional atau untuk kebutuhan _debugging_ pada dataset sangat kecil.

### Alasan Keputusan

1. **Performa Rata-rata Jauh Lebih Unggul:** Di dunia nyata, kasus terburuk murni jarang terjadi apabila pemilihan pivot dioptimalkan. Pada `n = 1000`, Quick Sort terbukti **64.85x lebih cepat** pada data acak dan **498.87x lebih cepat** pada data berkategori identik dibanding Selection Sort.
2. **Skalabilitas terhadap Pertumbuhan Data:** Selection Sort selalu memaksa $\frac{n(n-1)}{2}$ perbandingan sehingga pertumbuhan datanya murni kuadratik tanpa peluang optimasi. Sebaliknya, Quick Sort memanfaatkan _3-way partitioning_ yang sangat cocok untuk atribut kategorikal dengan duplikasi tinggi.
3. **Efisiensi Memori & Cache Locality:** Quick Sort memproses subarray secara berurutan pada lokasi memori berdekatan sehingga lebih ramah terhadap cache CPU dibanding beberapa algoritma $O(n \log n)$ lain yang membutuhkan buffer besar.

### Strategi Mitigasi Worst Case Quick Sort _(Usulan Pengembangan)_

> **Catatan Implementasi Saat Ini:** Kode `src/algorithms/quickSort.js` pada proyek ini **saat ini menggunakan pivot elemen terakhir (`result[high]`)** untuk mendemonstrasikan perilaku _worst case_ secara nyata. Strategi berikut **belum diimplementasikan** dan merupakan **usulan pengembangan** untuk lingkungan produksi:

1. **Randomized Pivot Selection:** Memilih indeks pivot secara acak pada rentang `[low, high]` sehingga pola input tertentu tidak secara konsisten menghasilkan partisi buruk.
2. **Median-of-Three Pivot:** Memilih nilai tengah dari elemen `low`, `mid`, dan `high` sebagai pivot agar partisi lebih seimbang.
3. **Introsort (Algoritma Hibrida):** Melacak kedalaman rekursi; apabila melebihi $2 \lfloor \log_2 n \rfloor$, beralih ke **Heap Sort** untuk menjamin batas atas $O(n \log n)$ pada semua kondisi, serta memakai **Insertion Sort** untuk subarray berukuran sangat kecil.

---

## Referensi

1. Rustam, E. _Books Dataset_. Kaggle. [https://www.kaggle.com/datasets/elvinrustam/books-dataset](https://www.kaggle.com/datasets/elvinrustam/books-dataset)
2. Cormen, T. H., Leiserson, C. E., Rivest, R. L., & Stein, C. (2022). _Introduction to Algorithms_ (4th ed.). MIT Press.
3. Sedgewick, R., & Wayne, K. (2011). _Algorithms_ (4th ed.). Addison-Wesley. (Bagian _3-Way Quicksort / Dutch National Flag_).
4. Slide & Modul Perkuliahan _Analisis Kompleksitas Algoritma (CAK2BAB2)_, Fakultas Informatika, Telkom University, 2026.
5. Node.js Documentation — Performance Measurement APIs (`perf_hooks` / `performance.now()`): [https://nodejs.org/api/perf_hooks.html](https://nodejs.org/api/perf_hooks.html)
6. MDN Web Docs — `String.prototype.localeCompare()`: [https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/localeCompare](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/localeCompare)
7. Recharts Documentation: [https://recharts.org/](https://recharts.org/)
8. Papa Parse Documentation: [https://www.papaparse.com/](https://www.papaparse.com/)

<?php

namespace Database\Seeders;

use App\Models\Aspiration;
use App\Models\Attendance;
use App\Models\Division;
use App\Models\Event;
use App\Models\Member;
use App\Models\Period;
use App\Models\Post;
use App\Models\Program;
use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        DB::transaction(function () {
            $period = Period::create([
                'name' => '2026/2027',
                'slug' => '2026-2027',
                'starts_on' => '2026-07-01',
                'ends_on' => '2027-06-30',
                'is_active' => true,
            ]);

            $divisions = $this->createDivisions();
            $members = $this->createMembers($period, $divisions);
            $this->createPrograms($divisions);
            $events = $this->createEvents();
            $this->createPosts();
            $this->createAspirations();
            $this->createUsers($members);
            $this->seedAttendance($events, $members);
            SiteSetting::current();
        });
    }

    private function createDivisions(): array
    {
        $rows = [
            ['Keagamaan', 'Keagamaan', 'keagamaan', 'Menjaga kegiatan rohani sekolah tetap hidup dan terbuka untuk semua siswa.', 'Kajian, peringatan hari besar, dan pembinaan akhlak'],
            ['Sosial dan Kemanusiaan', 'Sosial', 'sosial-kemanusiaan', 'Menggerakkan kepedulian siswa lewat aksi kecil yang rutin dan terkoordinasi.', 'Bakti sosial, donor darah, dan penggalangan bantuan'],
            ['Olahraga dan Kesehatan', 'Olahraga', 'olahraga-kesehatan', 'Mengelola kompetisi antar kelas dan kampanye hidup sehat di lingkungan sekolah.', 'Liga kelas, senam bersama, dan pemeriksaan kesehatan'],
            ['Seni dan Budaya', 'Seni', 'seni-budaya', 'Memberi panggung bagi karya siswa, dari musik sampai pertunjukan sekolah.', 'Pagelaran, pameran karya, dan latihan bersama'],
            ['Pendidikan dan IPTEK', 'Pendidikan', 'pendidikan-iptek', 'Membuat belajar terasa dekat: literasi, riset kecil, dan kompetisi akademik.', 'Pekan literasi, kelas riset, dan olimpiade internal'],
            ['Lingkungan Hidup', 'Lingkungan', 'lingkungan-hidup', 'Merawat kebiasaan baik di sekolah, dari pemilahan sampah sampai taman kelas.', 'Bank sampah, piket hijau, dan audit kebersihan'],
            ['Kewirausahaan', 'Kewirausahaan', 'kewirausahaan', 'Melatih siswa mengelola ide menjadi produk dan menghitung untung rugi.', 'Market day, koperasi siswa, dan pelatihan usaha'],
            ['Hubungan Masyarakat dan Media', 'Humas', 'humas-media', 'Menjaga informasi sekolah tetap akurat, rapi, dan sampai ke semua siswa.', 'Jurnalistik, media sosial, dan dokumentasi acara'],
        ];

        $divisions = [];
        foreach ($rows as $index => [$name, $short, $slug, $description, $focus]) {
            $divisions[$slug] = Division::create([
                'name' => $name,
                'short_name' => $short,
                'slug' => $slug,
                'description' => $description,
                'focus' => $focus,
                'sort_order' => $index + 1,
            ]);
        }

        return $divisions;
    }

    private function createMembers(Period $period, array $divisions): array
    {
        $core = [
            ['Arundhati Prameswari', 'Ketua Umum', 'XII MIPA 3', 'inti', null, 'Memimpin arah kabinet dan memastikan setiap divisi punya ruang untuk bergerak.', 'Aksara bukan panggung satu orang. Setiap program harus bisa dijelaskan, dijalankan, dan dievaluasi bersama.'],
            ['Bimasakti Nurwidya', 'Wakil Ketua Umum', 'XII IPS 1', 'inti', null, 'Mengoordinasikan lintas divisi dan mengambil alih ketika ada agenda yang tersendat.', 'Lebih baik satu langkah kecil yang selesai daripada rencana besar yang berhenti di rapat.'],
            ['Nadia Kusumawardhani', 'Sekretaris Umum', 'XI MIPA 2', 'inti', null, 'Menjaga arsip, notulen, dan semua janji yang tercatat di rapat.', null],
            ['Rangga Wibisana', 'Wakil Sekretaris', 'XI IPS 2', 'inti', null, 'Menyiapkan administrasi kegiatan dan surat-menyurat internal.', null],
            ['Kirana Maheswari', 'Bendahara Umum', 'XII MIPA 1', 'inti', null, 'Mengelola anggaran dan memastikan setiap rupiah punya catatan.', null],
            ['Adhitama Prasetya', 'Wakil Bendahara', 'XI MIPA 4', 'inti', null, 'Membantu pencatatan kas dan laporan keuangan tiap program.', null],
            ['Dra. Retno Wulandari, M.Pd', 'Pembina OSIS', 'Guru', 'pembina', null, 'Mendampingi kepengurusan dan menjembatani program siswa dengan kebijakan sekolah.', null],
        ];

        $divisionPeople = [
            'keagamaan' => [
                ['Zahwa Nurhaliza', 'XII MIPA 2', 'Koordinator', 'Menjaga ritme kajian dan peringatan hari besar tetap berjalan.'],
                ['Fikri Ramadhan', 'XI MIPA 1', 'Anggota', null],
                ['Aisyah Putri Larasati', 'X MIPA 3', 'Anggota', null],
                ['Naufal Hakim', 'XI IPS 1', 'Anggota', null],
            ],
            'sosial-kemanusiaan' => [
                ['Sekar Ayu Lestari', 'XII IPS 2', 'Koordinator', 'Menyusun jadwal aksi sosial dan mendata penerima bantuan.'],
                ['Bagas Prakoso', 'XI MIPA 3', 'Anggota', null],
                ['Dinda Maharani', 'X IPS 1', 'Anggota', null],
                ['Ilham Fauzan', 'XI MIPA 2', 'Anggota', null],
            ],
            'olahraga-kesehatan' => [
                ['Yoga Pratama', 'XII MIPA 4', 'Koordinator', 'Mengatur liga kelas dan jadwal latihan bersama.'],
                ['Citra Ayudia', 'XI IPS 2', 'Anggota', null],
                ['Reza Mahendra', 'X MIPA 2', 'Anggota', null],
                ['Tania Puspita', 'XI MIPA 4', 'Anggota', null],
            ],
            'seni-budaya' => [
                ['Larasati Widodo', 'XII IPS 1', 'Koordinator', 'Menyiapkan panggung dan menyatukan tim pertunjukan.'],
                ['Arya Daniswara', 'XI MIPA 1', 'Anggota', null],
                ['Mutiara Sani', 'X IPS 2', 'Anggota', null],
                ['Raka Adiputra', 'XI IPS 1', 'Anggota', null],
            ],
            'pendidikan-iptek' => [
                ['Fadhil Arkananta', 'XII MIPA 1', 'Koordinator', 'Mengelola kelas riset kecil dan pekan literasi.'],
                ['Amira Zahira', 'XI MIPA 3', 'Anggota', null],
                ['Kevin Susanto', 'X MIPA 1', 'Anggota', null],
                ['Salma Nabila', 'XI MIPA 2', 'Anggota', null],
            ],
            'lingkungan-hidup' => [
                ['Gita Permatasari', 'XII MIPA 2', 'Koordinator', 'Menjalankan bank sampah dan audit kebersihan kelas.'],
                ['Danu Saputra', 'XI IPS 2', 'Anggota', null],
                ['Nabila Rahma', 'X MIPA 4', 'Anggota', null],
                ['Yudha Kurniawan', 'XI MIPA 1', 'Anggota', null],
            ],
            'kewirausahaan' => [
                ['Arini Kusumastuti', 'XII IPS 1', 'Koordinator', 'Menyiapkan market day dan mencatat laba koperasi siswa.'],
                ['Bintang Ramadhan', 'XI MIPA 4', 'Anggota', null],
                ['Farah Aulia', 'X IPS 1', 'Anggota', null],
                ['Gilang Saputra', 'XI IPS 1', 'Anggota', null],
            ],
            'humas-media' => [
                ['Devi Anggraini', 'XII MIPA 3', 'Koordinator', 'Menjaga suara sekolah di media sosial dan arsip dokumentasi.'],
                ['Alif Rizky', 'XI MIPA 2', 'Anggota', null],
                ['Naura Safira', 'X MIPA 4', 'Anggota', null],
                ['Rendi Kurnia', 'XI IPS 2', 'Anggota', null],
            ],
        ];

        $members = [];
        $order = 0;

        foreach ($core as $index => [$name, $position, $class, $tier, $division, $bio, $quote]) {
            $code = 'ARK-'.str_pad((string) ($index + 1), 3, '0', STR_PAD_LEFT);
            $members[$code] = Member::create([
                'period_id' => $period->id,
                'division_id' => null,
                'name' => $name,
                'slug' => Str::slug($name).'-'.($index + 1),
                'code' => $code,
                'nis' => '2026'.str_pad((string) ($index + 1), 3, '0', STR_PAD_LEFT),
                'class_name' => $class,
                'position' => $position,
                'tier' => $tier,
                'bio' => $quote ?: $bio,
                'sort_order' => $order++,
            ]);
        }

        foreach ($divisions as $slug => $division) {
            foreach ($divisionPeople[$slug] as $person => [$name, $class, $position, $bio]) {
                $order++;
                $code = 'ARK-'.str_pad((string) (100 + $order), 3, '0', STR_PAD_LEFT);
                $members[$code] = Member::create([
                    'period_id' => $period->id,
                    'division_id' => $division->id,
                    'name' => $name,
                    'slug' => Str::slug($name).'-'.$order,
                    'code' => $code,
                    'nis' => '2026'.str_pad((string) $order, 3, '0', STR_PAD_LEFT),
                    'class_name' => $class,
                    'position' => $position,
                    'tier' => $position === 'Koordinator' ? 'koordinator' : 'anggota',
                    'bio' => $bio,
                    'sort_order' => $order,
                ]);
            }
        }

        return $members;
    }

    private function createPrograms(array $divisions): void
    {
        $rows = [
            ['Aksara Fest 2027', 'seni-budaya', 'berjalan', 45, true, 'Panggung tahunan untuk musik, teater, dan pameran karya siswa. Tahun ini dikerjakan bersama empat divisi.', now()->addDays(40), now()->addDays(42), 18500000],
            ['Bank Sampah Sekolah', 'lingkungan-hidup', 'berjalan', 72, true, 'Setiap kelas memilah sampah kering, lalu ditimbang dan dijual tiap dua minggu. Hasilnya masuk kas kegiatan siswa.', now()->subDays(60), now()->addDays(120), 2400000],
            ['Pekan Literasi Aksara', 'pendidikan-iptek', 'berjalan', 55, true, 'Satu pekan membaca bersama, tukar buku, dan diskusi penulis muda. Setiap kelas mengirim satu perwakilan.', now()->subDays(12), now()->addDays(28), 3100000],
            ['Jumat Berbagi', 'sosial-kemanusiaan', 'berjalan', 60, false, 'Penggalangan makanan layak dan alat tulis untuk siswa yang membutuhkan, disalurkan tanpa upacara.', now()->subDays(90), now()->addDays(150), 4500000],
            ['Kajian Rutin Kamis', 'keagamaan', 'berjalan', 68, false, 'Kajian singkat selepas pulang sekolah dengan pembicara bergantian dari guru dan siswa.', now()->subDays(70), now()->addDays(160), 1200000],
            ['Liga Kelas 2027', 'olahraga-kesehatan', 'rencana', 20, false, 'Kompetisi futsal dan voli antar kelas dengan jadwal yang tidak menabrak jam pelajaran.', now()->addDays(50), now()->addDays(75), 6200000],
            ['Market Day Kewirausahaan', 'kewirausahaan', 'selesai', 100, false, 'Siswa menjual produk buatan sendiri selama dua hari. Laba bersih dicatat sebagai kas divisi.', now()->subDays(45), now()->subDays(43), 2800000],
            ['Kelas Jurnalistik Dasar', 'humas-media', 'selesai', 100, false, 'Pelatihan menulis berita, wawancara, dan fotografi untuk anggota baru tim media.', now()->subDays(30), now()->subDays(30), 900000],
            ['Piket Hijau', 'lingkungan-hidup', 'berjalan', 65, false, 'Piket taman kelas setiap Jumat dan pencatatan tanaman yang perlu diganti.', now()->subDays(100), now()->addDays(100), 1500000],
            ['Aspirasi Terjawab', 'pendidikan-iptek', 'berjalan', 50, false, 'Setiap aspirasi yang masuk diberi status dan jawaban dalam sepuluh hari kerja.', now()->subDays(20), now()->addDays(200), 500000],
            ['Donor Darah Sekolah', 'sosial-kemanusiaan', 'selesai', 100, false, 'Bekerja sama dengan PMI setempat. Pendaftaran dibuka untuk guru, siswa, dan warga sekitar.', now()->subDays(21), now()->subDays(21), 1800000],
            ['Rekap Data Kepengurusan', 'humas-media', 'berjalan', 80, false, 'Merapikan data anggota, jadwal, dan arsip kegiatan ke dalam satu portal.', now()->subDays(14), now()->addDays(30), 0],
        ];

        foreach ($rows as [$title, $division, $status, $progress, $featured, $description, $start, $end, $budget]) {
            Program::create([
                'division_id' => $divisions[$division]->id,
                'title' => $title,
                'slug' => Str::slug($title),
                'summary' => Str::limit($description, 95),
                'description' => $description,
                'status' => $status,
                'starts_on' => $start,
                'ends_on' => $end,
                'budget' => $budget,
                'progress' => $progress,
                'is_featured' => $featured,
            ]);
        }
    }

    private function createEvents(): array
    {
        $rows = [
            ['Pelantikan Pengurus 2026/2027', 'Aula Utama', now()->subDays(28)->setTime(8, 0), now()->subDays(28)->setTime(12, 0), 'internal', 'Pelantikan dan serah terima jabatan kepengurusan periode sebelumnya.'],
            ['Workshop Jurnalistik Dasar', 'Lab Bahasa', now()->subDays(7)->setTime(9, 0), now()->subDays(7)->setTime(14, 0), 'internal', 'Pelatihan menulis berita dan wawancara untuk tim media dan perwakilan kelas.'],
            ['Gladi Bersih Aksara Fest', 'Lapangan Utama', now()->addDays(6)->setTime(15, 30), now()->addDays(6)->setTime(17, 30), 'internal', 'Pengecekan panggung, rundown, dan pembagian tugas hari-H.'],
            ['Bakti Sosial Desa Sukamaju', 'Desa Sukamaju', now()->addDays(8)->setTime(7, 0), now()->addDays(8)->setTime(13, 0), 'publik', 'Penyaluran bantuan dan kerja bakti bersama warga. Titik kumpul di gerbang sekolah.'],
            ['Musyawarah Tengah Periode', 'Ruang OSIS', now()->addDays(28)->setTime(8, 0), now()->addDays(28)->setTime(15, 0), 'internal', 'Evaluasi program semester pertama dan penetapan prioritas semester kedua.'],
            ['Rapat Evaluasi Bulanan', 'Ruang OSIS', now()->addDays(35)->setTime(15, 0), now()->addDays(35)->setTime(16, 30), 'internal', 'Laporan singkat tiap divisi dan pengecekan tindak lanjut aspirasi.'],
            ['Aksara Fest 2027', 'Lapangan Utama', now()->addDays(64)->setTime(8, 0), now()->addDays(65)->setTime(21, 0), 'publik', 'Pagelaran musik, pameran karya, dan bazar kewirausahaan siswa.'],
        ];

        $events = [];
        foreach ($rows as $index => [$title, $location, $start, $end, $category, $description]) {
            $events[] = Event::create([
                'title' => $title,
                'slug' => Str::slug($title),
                'description' => $description,
                'location' => $location,
                'starts_at' => $start,
                'ends_at' => $end,
                'category' => $category,
                'attendance_code' => 'ARK-'.strtoupper(Str::random(5)),
                'is_public' => true,
            ]);
        }

        return $events;
    }

    private function createPosts(): void
    {
        $rows = [
            ['Aksara Fest 2027 Dibuka untuk Usulan Konsep', 'Program', true, 2, 'Divisi Seni dan Budaya membuka pengumpulan konsep panggung dan susunan acara. Usulan ditutup akhir bulan.', "Aksara Fest kembali digelar tahun ini dengan format yang sedikit berbeda. Panitia membuka pengumpulan konsep dari perwakilan kelas, bukan hanya dari kepengurusan.\n\nUsulan bisa berisi ide panggung, daftar penampil, atau rancangan bazar. Semua usulan akan dibahas dalam rapat koordinasi dan dipilih berdasarkan kesiapan tim, bukan popularitas semata.\n\nBagi yang ingin ikut serta, silakan hubungi koordinator divisi Seni dan Budaya atau kirim lewat kotak aspirasi dengan kategori Kegiatan."],
            ['Jumat Berbagi: Belajar Menyalurkan Tanpa Upacara', 'Kegiatan', false, 5, 'Program rutin ini berjalan sejak awal periode. Fokusnya sederhana: memastikan bantuan sampai tanpa mempermalukan penerima.', "Jumat Berbagi bukan program baru, tetapi cara menjalankannya yang kami ubah. Data penerima dikumpulkan oleh wali kelas, bukan dipilih di depan forum.\n\nSetiap paket berisi makanan layak dan alat tulis. Penyaluran dilakukan setelah jam pelajaran agar tidak mengganggu kelas dan tidak menjadi tontonan.\n\nLaporan singkat tiap pekan dicatat oleh divisi Sosial dan Kemanusiaan, lalu direkap di portal ini."],
            ['Menulis Tanpa Menunggu Inspirasi', 'Kegiatan', false, 8, 'Workshop Jurnalistik mengajarkan satu hal yang jarang dibahas: menulis berita dimulai dari daftar pertanyaan, bukan dari mood.', "Sebanyak 32 siswa mengikuti workshop jurnalistik dasar di Lab Bahasa. Materi dimulai dari cara membuat daftar pertanyaan, lalu berlatih wawancara singkat dengan narasumber.\n\nPeserta juga belajar memotong kalimat yang terlalu panjang dan membedakan fakta dengan opini. Latihan ditutup dengan menulis berita 200 kata dalam waktu 30 menit.\n\nHasil latihan akan dipublikasikan bertahap di kanal sekolah setelah melalui penyuntingan tim media."],
            ['Kotak Aspirasi Kini Punya Status dan Tenggat', 'Layanan', false, 12, 'Setiap aspirasi yang masuk akan diberi status baru, diproses, atau selesai. Jawaban wajib ada dalam sepuluh hari kerja.', "Sebelumnya aspirasi masuk lewat banyak jalur dan sulit dilacak. Mulai periode ini, semua aspirasi dicatat di satu tempat dan diberi nomor.\n\nPemohon bisa memilih menyembunyikan identitas. Isi aspirasi tetap dibaca oleh pengurus, dan jawabannya dipublikasikan tanpa nama.\n\nJika aspirasi belum dijawab dalam sepuluh hari kerja, divisi terkait akan diingatkan pada rapat evaluasi bulanan."],
            ['Bank Sampah Mulai Menampung dari Setiap Kelas', 'Lingkungan', false, 19, 'Pemilahan sampah kering berjalan tiap dua minggu. Hasil penjualan dicatat terbuka untuk semua siswa.', "Bank Sampah Sekolah bekerja sama dengan pengurus kelas untuk memilah sampah kering. Botol, kertas, dan kaleng dikumpulkan di titik yang sudah ditentukan.\n\nSetiap dua minggu, sampah ditimbang dan dijual. Hasilnya masuk kas kegiatan siswa dan digunakan untuk membeli alat kebersihan.\n\nCatatan berat dan hasil penjualan ditempel di papan pengumuman agar bisa diperiksa siapa saja."],
            ['Panggilan untuk Divisi Lingkungan Hidup', 'Organisasi', false, 24, 'Divisi Lingkungan Hidup membuka dua posisi anggota tambahan untuk siswa kelas X. Pendaftaran lewat sekretariat.', "Divisi Lingkungan Hidup membutuhkan dua anggota tambahan untuk membantu pencatatan bank sampah dan perawatan taman kelas.\n\nKriteria utamanya sederhana: bersedia datang pada Jumat sore dan teliti mencatat angka. Tidak perlu pengalaman sebelumnya.\n\nPendaftaran dibuka di sekretariat OSIS sampai akhir bulan. Wawancara singkat akan dilakukan oleh koordinator divisi."],
        ];

        foreach ($rows as [$title, $category, $featured, $daysAgo, $excerpt, $body]) {
            Post::create([
                'title' => $title,
                'slug' => Str::slug($title),
                'category' => $category,
                'excerpt' => $excerpt,
                'body' => $body,
                'author' => 'Tim Media Aksara',
                'published_at' => now()->subDays($daysAgo)->setTime(9, 0),
                'is_featured' => $featured,
            ]);
        }
    }

    private function createAspirations(): void
    {
        $rows = [
            ['Raka', 'XI IPS 1', 'Fasilitas', 'Mohon tambahan colokan listrik di ruang baca perpustakaan. Banyak siswa membawa laptop tetapi stopkontak hanya ada dua.', 'selesai', 'Sudah dikoordinasikan dengan bagian sarana. Empat titik tambahan dipasang minggu ini.', false, 18],
            [null, null, 'Kegiatan', 'Bisa diadakan lagi kelas fotografi untuk tim media? Waktu workshop kemarin terlalu singkat.', 'diproses', null, true, 9],
            ['Nabila', 'X MIPA 4', 'Kesejahteraan', 'Kantin sebaiknya menyediakan air minum isi ulang gratis agar siswa tidak terus membeli air kemasan.', 'diproses', null, false, 7],
            ['Fajar', 'XII MIPA 2', 'Akademik', 'Jadwal try out bentrok dengan latihan lomba. Bisa dibuatkan jadwal susulan?', 'selesai', 'Jadwal susulan dibuka Sabtu pekan depan. Hubungi wali kelas untuk didaftarkan.', false, 21],
            [null, null, 'Lingkungan', 'Tempat sampah di koridor lantai dua belum dipisah organik dan anorganik.', 'baru', null, true, 2],
            ['Salsa', 'XI MIPA 1', 'Kegiatan', 'Usul tema Aksara Fest tahun ini tentang karya siswa, bukan hanya penampilan band.', 'baru', null, false, 1],
        ];

        foreach ($rows as [$name, $class, $category, $message, $status, $response, $anonymous, $daysAgo]) {
            Aspiration::create([
                'name' => $name,
                'class_name' => $class,
                'category' => $category,
                'message' => $message,
                'status' => $status,
                'response' => $response,
                'is_anonymous' => $anonymous,
                'created_at' => now()->subDays($daysAgo),
                'updated_at' => now()->subDays($daysAgo),
            ]);
        }
    }

    private function createUsers(array $members): void
    {
        $accounts = [
            ['Super Admin', 'superadmin@kabinetaksara.sch.id', 'superadmin', null],
            ['Admin Sekretariat', 'admin@kabinetaksara.sch.id', 'admin', 'ARK-003'],
            ['Arundhati Prameswari', 'ketua@kabinetaksara.sch.id', 'pengurus', 'ARK-001'],
            ['Fikri Ramadhan', 'anggota@kabinetaksara.sch.id', 'anggota', 'ARK-109'],
        ];

        foreach ($accounts as [$name, $email, $role, $memberCode]) {
            $user = User::create([
                'name' => $name,
                'email' => $email,
                'password' => 'aksara2026',
                'role' => $role,
            ]);

            if (isset($members[$memberCode])) {
                $members[$memberCode]->update(['user_id' => $user->id]);
            }
        }
    }

    private function seedAttendance(array $events, array $members): void
    {
        $pastEvent = $events[0];
        $attendees = array_slice(array_values($members), 0, 24);

        foreach ($attendees as $index => $member) {
            Attendance::create([
                'event_id' => $pastEvent->id,
                'member_id' => $member->id,
                'status' => 'hadir',
                'method' => 'kode',
                'checked_in_at' => $pastEvent->starts_at->copy()->addMinutes(4 + $index),
            ]);
        }
    }
}

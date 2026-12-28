"""Data awal website PRM Jebres Timur: pengurus, masjid, berita, agenda, dan tautan terkait.

Profil/kontak dan layanan sudah dibuat oleh migrasi 0004 dan 0005.

Sumber: Lampiran Surat Keputusan PCM Jebres Kota Surakarta No. 014/KEP/IV.0/A/2023 tentang
Pimpinan Ranting Muhammadiyah Jebres Timur Cabang Muhammadiyah Jebres Kota Surakarta Periode
Muktamar 48, ditetapkan di Surakarta 7 Jumadil Akhir 1445 H / 20 Desember 2023.
Jabatan, nama, dan gelar ditulis persis seperti di SK; urutan dalam tiap jabatan mengikuti nomor di SK.
"""
from django.core.management import call_command
from django.core.management.base import BaseCommand
from django.db import transaction

from content.models import Agenda, AmalUsaha, Berita, Pengurus, TautanTerkait

T = Pengurus.Tingkat
SK_SUMBER = "SK PCM Jebres Kota Surakarta No. 014/KEP/IV.0/A/2023 (20 Desember 2023)"
SK_PERIODE = "Muktamar 48"
SK_PENGURUS = [
    (T.PENASEHAT, "Penasehat", ["Ismadi Fuad Al-Fahmi, S.Ag.", "Drs. H. Sutrisno Al Habib, M.Pd.", "DR. H. Suharno, M.Pd."]),
    (T.KETUA, "Ketua", ["Ngudi Rejo Widodo", "M. Gunawan Setyadi, S.Si. M.Si.", "Drs. H. Sunardi"]),
    (T.SEKRETARIS_BENDAHARA, "Sekretaris", ["Aflakhul Adhim, S.Ak.", "Sumardi"]),
    (T.SEKRETARIS_BENDAHARA, "Bendahara", ["Azhar Much. Akbar, SE.", "Budiman, SHI"]),
    (T.ANGGOTA, "Anggota", ["Rochmad", "Ary Mursida", "Izzul Musthofa Zulfa", "Triyono", "Mahfudz"]),
    (T.SEKSI, "Seksi Pendidikan", ["DR. H. Suharno, M.Pd.", "Anton Brury Rahmat Hidayat, ST. M.Ag.", "Ferry Firmansyah, Lc.", "Danang Sukocon, S.Pd."]),
    (T.SEKSI, "Seksi Tabligh", ["Drs. H. Sutrisno Al Habib, M.Pd.", "Waluyo, S.Kar. M.Sn.", "Ikhwan, S.Ag."]),
    (T.SEKSI, "Seksi Wakaf", ["Karjono", "M. Ridwan", "Mardiyono"]),
    (T.SEKSI, "Seksi Ekonomi", ["Anggi Bitho, S.P.", "Suroto", "Suryanto"]),
    (T.SEKSI, "Seksi PKU", ["Basuki, S.Kep.", "Drs. H. Sunardi", "Purwidodo, S.Ked"]),
    (T.SEKSI, "Seksi Humas", ["Arief Nasrulloh, S.Sos", "Suryanto", "Taufiq", "Bambang"]),
]
TAUTAN = [
    ("Pimpinan Pusat Muhammadiyah", "https://muhammadiyah.or.id/"),
    ("Pimpinan Wilayah Muhammadiyah Jawa Tengah", "https://muhammadiyahjateng.or.id/"),
    ("Pimpinan Daerah Muhammadiyah Kota Surakarta", "https://muhammadiyahjateng.or.id/pimpinan-daerah-muhammadiyah-kota-surakarta/"),
]
KERANGKA_AUM = [AmalUsaha.Bidang.PENDIDIKAN, AmalUsaha.Bidang.KESEHATAN, AmalUsaha.Bidang.SOSIAL, AmalUsaha.Bidang.EKONOMI]


def baris_pengurus(kerangka=False):
    """Pengurus sesuai SK. Urutan naik 10 per orang dalam tiap bagian agar pengurus baru mudah disisipkan."""
    baris, urutan = [], {}
    for tingkat, jabatan, daftar in SK_PENGURUS:
        for nama in daftar:
            urutan[tingkat] = urutan.get(tingkat, 0) + 10
            baris.append(Pengurus(tingkat=tingkat, jabatan=jabatan, nama="Xxx" if kerangka else nama,
                                  periode="" if kerangka else SK_PERIODE, urutan=urutan[tingkat]))
    return baris


class Command(BaseCommand):
    help = (f"Isi data riil ke tabel yang masih kosong: pengurus sesuai {SK_SUMBER}, masjid, berita, agenda, tautan. "
            "--kerangka: struktur yang sama dengan nama 'Xxx' (plus kerangka amal usaha); "
            "--ganti: hapus semua pengurus yang ada (termasuk fotonya) lalu isi ulang.")

    def add_arguments(self, parser):
        parser.add_argument("--kerangka", action="store_true", help="Pakai nama 'Xxx' alih-alih nama di SK, dan buat kerangka amal usaha bila tabelnya kosong.")
        parser.add_argument("--ganti", action="store_true", help="Hapus semua pengurus yang ada, termasuk fotonya, sebelum mengisi ulang.")

    def handle(self, *args, kerangka=False, ganti=False, **options):
        with transaction.atomic():
            if ganti:
                foto = [orang.foto for orang in Pengurus.objects.exclude(foto="")]
                jumlah, _ = Pengurus.objects.all().delete()
                transaction.on_commit(lambda: [f.storage.delete(f.name) for f in foto])
                self.stdout.write(f"{jumlah} pengurus lama dihapus.")
            if Pengurus.objects.exists():
                self.stdout.write(self.style.WARNING("Tabel pengurus sudah berisi data, tidak ada yang ditambahkan. Pakai --ganti untuk menggantinya."))
            else:
                baru = Pengurus.objects.bulk_create(baris_pengurus(kerangka))
                keterangan = "dengan nama 'Xxx'" if kerangka else f"sesuai {SK_SUMBER}"
                self.stdout.write(self.style.SUCCESS(f"{len(baru)} pengurus dibuat {keterangan}."))
            if kerangka:
                if AmalUsaha.objects.exists():
                    self.stdout.write("Amal usaha sudah berisi data, kerangka tidak ditambahkan.")
                else:
                    AmalUsaha.objects.bulk_create(AmalUsaha(nama="Xxx", bidang=bidang, urutan=i) for i, bidang in enumerate(KERANGKA_AUM, 1))
                    self.stdout.write(self.style.SUCCESS(f"{len(KERANGKA_AUM)} kerangka amal usaha dibuat."))
        if not kerangka:
            for model, perintah in ((AmalUsaha, "seed_masjid"), (Berita, "seed_berita_sumber"), (Agenda, "seed_agenda_kegiatan")):
                if model.objects.exists():
                    self.stdout.write(f"{model._meta.verbose_name} sudah berisi data, dilewati.")
                else:
                    call_command(perintah, stdout=self.stdout, stderr=self.stderr)
            if not TautanTerkait.objects.exists():
                TautanTerkait.objects.bulk_create(TautanTerkait(nama=nama, url=url, urutan=i) for i, (nama, url) in enumerate(TAUTAN, 1))
                self.stdout.write(self.style.SUCCESS(f"{len(TAUTAN)} tautan terkait dibuat."))

"""Tambahkan berita rujukan yang menyoroti kegiatan dan prestasi PRM Jebres Timur."""
from datetime import datetime

from django.core.management.base import BaseCommand
from django.utils import timezone

from content.models import Berita
from content.seed_media import pasang_gambar


BERITA = [
    {
        "judul": "Inovasi HidroponikMu Muhammadiyah Surakarta Curi Perhatian di Expo CRM Jateng 2026",
        "ringkasan": "Inovasi HidroponikMu Muhammadiyah Surakarta menarik perhatian dalam Expo CRM Jawa Tengah 2026.",
        "isi": "Liputan tentang HidroponikMu Muhammadiyah Surakarta di Expo CRM Jateng 2026.",
        "source_url": "https://pwmjateng.com/hidroponikmu-muhammadiyah-surakarta-expo-crm-jateng-2026/",
        "gambar_sampul": "berita/hidroponikmu-expo.png",
        "tanggal_terbit": (2026, 8, 12),
    },
    {
        "judul": "Cabang Ranting Award 2022 LPCR Selesai, Berikut Daftar Para Pemenangnya",
        "ringkasan": "PRM Jebres Timur Surakarta meraih Juara 1 kategori vlog dalam Cabang Ranting Award 2022.",
        "isi": "Liputan hasil Cabang Ranting Award 2022 LPCR, termasuk prestasi PRM Jebres Timur sebagai Juara 1 kategori vlog.",
        "source_url": "https://muhammadiyah.or.id/2022/03/cabang-ranting-award-2022-lpcr-selesai-berikut-daftar-para-pemenangnya/",
        "gambar_sampul": "berita/mandiri-cabang-ranting.png",
        "tanggal_terbit": (2022, 3, 2),
    },
    {
        "judul": "Berkreasi Memandirikan Cabang dan Ranting Muhammadiyah",
        "ringkasan": "Artikel mengenai upaya berkreasi untuk memandirikan cabang dan ranting Muhammadiyah.",
        "isi": "Baca liputan tentang upaya memandirikan cabang dan ranting Muhammadiyah.",
        "source_url": "https://muhammadiyahsolo.com/20260216/berkreasi-memandirikan-cabang-dan-ranting-muhammadiyah-14537",
        "gambar_sampul": "berita/cabang-ranting-award.png",
        "tanggal_terbit": (2026, 2, 16),
    },
]


class Command(BaseCommand):
    help = "Tambahkan atau perbarui tiga berita rujukan Muhammadiyah secara idempoten."

    def handle(self, *args, **options):
        for item in BERITA:
            values = item.copy()
            values["tanggal_terbit"] = timezone.make_aware(datetime(*values["tanggal_terbit"]))
            values["status"] = Berita.Status.TERBIT
            if not pasang_gambar(values["gambar_sampul"]):
                self.stderr.write(self.style.ERROR(f"Gambar tidak ditemukan: {values['gambar_sampul']}"))
                values["gambar_sampul"] = ""
            Berita.objects.update_or_create(judul=values["judul"], defaults=values)
        self.stdout.write(self.style.SUCCESS(f"{len(BERITA)} berita sumber ditambahkan/diperbarui."))

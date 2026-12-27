"""Tambahkan tujuh masjid yang terdokumentasi ke daftar amal usaha."""
from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand

from content.models import AmalUsaha


MASJID = [
    ("Masjid As-Syukur (Jasim Al Uhali)", "masjid-as-syukur.jpeg", "Jl. Ki Hajar Dewantara No. 61, Jebres, Kec. Jebres, Kota Surakarta, Jawa Tengah 57126", "https://maps.app.goo.gl/m8vCLC5M9As9NB9T8"),
    ("Masjid Al-Fath", "masjid-al-fath.jpeg", "Gg. Kartika 1, Jebres, Kec. Jebres, Kota Surakarta, Jawa Tengah 57126", ""),
    ("Masjid Darussalam", "masjid-darussalam.jpeg", "CVW7+8WV, Jebres, Surakarta City, Central Java 57126", "https://maps.app.goo.gl/D6X4ghwh4BrndBWo9"),
    ("Masjid Baitussalam", "masjid-baitussalam.jpeg", "Jl. Sawah Karang, Jebres, Kec. Jebres, Kota Surakarta, Jawa Tengah 57126", "https://maps.app.goo.gl/u4BxhTcvqK72EzBP7"),
    ("Masjid Al-Ilyas", "masjid-al-ilyas.jpeg", "Gg. Awan 3, Jebres, Kec. Jebres, Kota Surakarta, Jawa Tengah 57126", ""),
    ("Masjid Al-Hikmah", "masjid-al-hikmah.jpeg", "Jl. Ki Hajar Dewantara, Jebres, Kec. Jebres, Kota Surakarta, Jawa Tengah 57126", ""),
    ("Masjid Al-Fajar", "masjid-al-fajar.jpeg", "Jalan Gulon No. 20, Jebres, Kec. Jebres, Kota Surakarta, Jawa Tengah 57126", "https://maps.app.goo.gl/838wVvvY2nYepThS8"),
]


class Command(BaseCommand):
    help = "Tambahkan data tujuh masjid beserta foto ke amal usaha; aman dijalankan ulang."

    def handle(self, *args, **options):
        added = 0
        for order, (name, filename, address, maps_url) in enumerate(MASJID, 1):
            relative_photo = f"amal-usaha/{filename}"
            if not (Path(settings.MEDIA_ROOT) / relative_photo).is_file():
                self.stderr.write(self.style.ERROR(f"Foto tidak ditemukan: {relative_photo}"))
                continue
            _, created = AmalUsaha.objects.update_or_create(
                nama=name,
                defaults={
                    "bidang": AmalUsaha.Bidang.LAINNYA,
                    "jenis": "Masjid",
                    "deskripsi": "Masjid di lingkungan Jebres, Surakarta.",
                    "alamat": address,
                    "maps_url": maps_url,
                    "foto": relative_photo,
                    "urutan": order,
                },
            )
            added += created
        self.stdout.write(self.style.SUCCESS(f"{added} masjid ditambahkan; data yang sudah ada dipertahankan."))

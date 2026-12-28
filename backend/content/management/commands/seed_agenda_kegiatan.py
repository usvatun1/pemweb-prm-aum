"""Tambahkan agenda kegiatan PRM Jebres Timur secara idempoten."""
from datetime import datetime

from django.core.management.base import BaseCommand
from django.utils import timezone

from content.models import Agenda


AGENDA = [
    ("Open Recruitment Takmir Masjid", datetime(2024, 11, 1), None, "", ""),
    ("Cek Kesehatan Gratis", datetime(2024, 11, 1, 15, 0), datetime(2024, 11, 1, 16, 30), "Masjid Eid Salim Al-Anzi", "Tersedia layanan cek gula darah, cek kolestrol, dan cek asam urat."),
    ("Kids Fun Game", datetime(2024, 11, 1), None, "Lapangan Ngoresan", ""),
]


class Command(BaseCommand):
    help = "Tambahkan atau perbarui tiga agenda kegiatan 1 November 2024."

    def handle(self, *args, **options):
        Agenda.objects.filter(nama_kegiatan="Medikal Cek-up").update(nama_kegiatan="Cek Kesehatan Gratis")
        for nama, waktu, waktu_selesai, tempat, keterangan in AGENDA:
            Agenda.objects.update_or_create(
                nama_kegiatan=nama,
                defaults={
                    "waktu_mulai": timezone.make_aware(waktu),
                    "waktu_selesai": timezone.make_aware(waktu_selesai) if waktu_selesai else None,
                    "tempat": tempat,
                    "keterangan": keterangan,
                },
            )
        self.stdout.write(self.style.SUCCESS(f"{len(AGENDA)} agenda ditambahkan/diperbarui."))

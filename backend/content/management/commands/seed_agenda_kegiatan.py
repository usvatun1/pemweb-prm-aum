"""Tambahkan agenda kegiatan PRM Jebres Timur secara idempoten."""
from datetime import datetime

from django.core.management.base import BaseCommand
from django.utils import timezone

from content.models import Agenda


AGENDA = [
    ("Open Recruitment Takmir Masjid", datetime(2024, 11, 1), "", ""),
    ("Medikal Cek-up", datetime(2024, 11, 1, 15, 0), "Masjid Eid Salim Al-Anzi", "Pukul 15.00–16.00."),
    ("Kids Fun Game", datetime(2024, 11, 1), "Lapangan Ngoresan", ""),
]


class Command(BaseCommand):
    help = "Tambahkan atau perbarui tiga agenda kegiatan 1 November 2024."

    def handle(self, *args, **options):
        for nama, waktu, tempat, keterangan in AGENDA:
            Agenda.objects.update_or_create(
                nama_kegiatan=nama,
                defaults={
                    "waktu_mulai": timezone.make_aware(waktu),
                    "tempat": tempat,
                    "keterangan": keterangan,
                },
            )
        self.stdout.write(self.style.SUCCESS(f"{len(AGENDA)} agenda ditambahkan/diperbarui."))

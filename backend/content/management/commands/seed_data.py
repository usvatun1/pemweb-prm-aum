from django.core.management.base import BaseCommand

class Command(BaseCommand):
    help = "Siapkan profil kosong untuk diisi setelah objek PRM/AUM dan sumber data terverifikasi."
    def handle(self, *args, **options):
        self.stdout.write(self.style.WARNING("Tidak ada data riil untuk di-seed. Pilih PRM/AUM dan isi konten dari sumber terverifikasi terlebih dahulu."))

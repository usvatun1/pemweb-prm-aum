"""Gambar bawaan untuk seed. Disalin ke storage aktif (folder media/ atau Supabase) saat seed dijalankan."""
from pathlib import Path

from django.core.files import File
from django.core.files.storage import default_storage

FOLDER = Path(__file__).resolve().parent


def pasang_gambar(nama):
    """Pastikan gambar `nama` (mis. "berita/x.png") ada di storage. False bila berkas sumbernya tidak ada."""
    if default_storage.exists(nama):
        return True
    sumber = FOLDER / nama
    if not sumber.is_file():
        return False
    with sumber.open("rb") as berkas:
        default_storage.save(nama, File(berkas))
    return True

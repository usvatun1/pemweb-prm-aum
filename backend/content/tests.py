import io
import shutil
import tempfile
from datetime import timedelta
from unittest import mock

from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.core.files.uploadedfile import SimpleUploadedFile
from django.core.management import call_command
from django.test import override_settings
from django.utils import timezone
from PIL import Image
from rest_framework.test import APITestCase

from .management.commands.seed_data import SK_PENGURUS
from .models import Agenda, AmalUsaha, Berita, Pengurus, PesanMasuk, TautanTerkait

User = get_user_model()
MEDIA = tempfile.mkdtemp()


def gambar(nama="foto.png"):
    buffer = io.BytesIO()
    Image.new("RGB", (8, 8), "#158356").save(buffer, "PNG")
    return SimpleUploadedFile(nama, buffer.getvalue(), content_type="image/png")


@override_settings(MEDIA_ROOT=MEDIA, PASSWORD_HASHERS=["django.contrib.auth.hashers.MD5PasswordHasher"])  # hasher cepat khusus test
class DasarTest(APITestCase):
    @classmethod
    def tearDownClass(cls):
        super().tearDownClass()
        shutil.rmtree(MEDIA, ignore_errors=True)

    def setUp(self):
        cache.clear()  # throttle memakai cache
        self.staf = User.objects.create_user("staf", password="Rahasia-Kuat-123", is_staff=True)
        self.super = User.objects.create_superuser("super", password="Rahasia-Kuat-123")
        self.biasa = User.objects.create_user("biasa", password="Rahasia-Kuat-123")

    def masuk(self, username="staf"):
        res = self.client.post("/api/auth/token/", {"username": username, "password": "Rahasia-Kuat-123"}, format="json")
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {res.data['access']}")
        return res


class KepengurusanTest(DasarTest):
    def test_publik_terurut_per_tingkat(self):
        Pengurus.objects.create(nama="B", jabatan="Seksi Tabligh", tingkat=Pengurus.Tingkat.SEKSI)
        Pengurus.objects.create(nama="", jabatan="Ketua", tingkat=Pengurus.Tingkat.KETUA)
        Pengurus.objects.create(nama="C", jabatan="Penasehat", tingkat=Pengurus.Tingkat.PENASEHAT)
        res = self.client.get("/api/pengurus/")
        self.assertEqual(res.status_code, 200)
        self.assertEqual([p["jabatan"] for p in res.data], ["Penasehat", "Ketua", "Seksi Tabligh"])
        self.assertEqual([p["tingkat_label"] for p in res.data], ["Penasehat", "Ketua", "Seksi"])
        self.assertNotIn("bidang", res.data[0])

    def test_kelola_butuh_staf(self):
        self.assertEqual(self.client.post("/api/kelola/pengurus/", {"jabatan": "Ketua"}).status_code, 401)

    def test_crud_dengan_foto(self):
        self.masuk()
        res = self.client.post("/api/kelola/pengurus/", {"nama": "Xxx", "jabatan": "Ketua", "tingkat": 1, "urutan": 1, "foto": gambar()}, format="multipart")
        self.assertEqual(res.status_code, 201, res.data)
        self.assertTrue(res.data["foto"].startswith("http"))
        pk = res.data["id"]
        res = self.client.patch(f"/api/kelola/pengurus/{pk}/", {"nama": "Ahmad", "hapus_foto": "true"}, format="multipart")
        self.assertEqual(res.status_code, 200, res.data)
        self.assertIsNone(res.data["foto"])
        self.assertEqual(Pengurus.objects.get(pk=pk).nama, "Ahmad")
        self.assertEqual(self.client.delete(f"/api/kelola/pengurus/{pk}/").status_code, 204)

    def test_seed_sesuai_sk(self):
        call_command("seed_data", stdout=io.StringIO())
        data = self.client.get("/api/pengurus/").data
        # Jabatan muncul dalam urutan lampiran SK, dan tiap jabatan berisi nama sesuai nomor urut di SK.
        kelompok = {}
        for orang in data:
            kelompok.setdefault(orang["jabatan"], []).append(orang["nama"])
        self.assertEqual(list(kelompok), [j for _, j, _ in SK_PENGURUS])
        self.assertEqual(list(kelompok.values()), [nama for _, _, nama in SK_PENGURUS])
        self.assertEqual(len(data), 35)
        self.assertEqual(kelompok["Ketua"], ["Ngudi Rejo Widodo", "M. Gunawan Setyadi, S.Si. M.Si.", "Drs. H. Sunardi"])
        self.assertEqual({o["periode"] for o in data}, {"Muktamar 48"})
        self.assertEqual({o["tingkat"] for o in data if o["jabatan"].startswith("Seksi")}, {Pengurus.Tingkat.SEKSI})

    def test_seed_tidak_menimpa_kecuali_ganti(self):
        Pengurus.objects.create(nama="Data lama", jabatan="Ketua", tingkat=Pengurus.Tingkat.KETUA, foto=gambar())
        lama = Pengurus.objects.get()
        call_command("seed_data", stdout=io.StringIO())
        self.assertEqual(Pengurus.objects.count(), 1)  # tabel berisi → tidak ditambah
        storage, berkas = lama.foto.storage, lama.foto.name
        self.assertTrue(storage.exists(berkas))
        with self.captureOnCommitCallbacks(execute=True):  # foto dihapus setelah transaksi berhasil
            call_command("seed_data", "--ganti", stdout=io.StringIO())
        self.assertEqual(Pengurus.objects.count(), 35)
        self.assertFalse(Pengurus.objects.filter(nama="Data lama").exists())
        self.assertFalse(storage.exists(berkas))  # foto pengurus lama ikut dihapus

    def test_seed_kerangka_hanya_jika_kosong(self):
        call_command("seed_data", "--kerangka", stdout=io.StringIO())
        self.assertEqual(Pengurus.objects.count(), 35)
        self.assertEqual(set(Pengurus.objects.values_list("nama", flat=True)), {"Xxx"})
        self.assertTrue(AmalUsaha.objects.filter(nama="Xxx").exists())
        call_command("seed_data", "--kerangka", stdout=io.StringIO())
        self.assertEqual(Pengurus.objects.count(), 35)


class AmalUsahaTest(DasarTest):
    def test_filter_bidang_dan_cari(self):
        AmalUsaha.objects.create(nama="SD Muhammadiyah", bidang="pendidikan")
        AmalUsaha.objects.create(nama="Klinik Pratama", bidang="kesehatan")
        self.assertEqual([u["nama"] for u in self.client.get("/api/amal-usaha/?bidang=kesehatan").data], ["Klinik Pratama"])
        self.assertEqual(len(self.client.get("/api/amal-usaha/?search=SD").data), 1)

    def test_validasi_tahun(self):
        self.masuk()
        res = self.client.post("/api/kelola/amal-usaha/", {"nama": "Xxx", "bidang": "sosial", "tahun_berdiri": 1800}, format="json")
        self.assertEqual(res.status_code, 400)
        self.assertIn("tahun_berdiri", res.data)


class PesanTest(DasarTest):
    data = {"nama": "Fulan", "email": "fulan@example.com", "subjek": "Informasi", "pesan": "Assalamu'alaikum, saya ingin bertanya jadwal kajian."}

    def test_pesan_tersimpan(self):
        res = self.client.post("/api/pesan/", self.data, format="json")
        self.assertEqual(res.status_code, 201, res.data)
        self.assertTrue(PesanMasuk.objects.filter(email="fulan@example.com", sudah_dibaca=False).exists())

    def test_pesan_pendek_dan_honeypot_ditolak(self):
        self.assertIn("pesan", self.client.post("/api/pesan/", {**self.data, "pesan": "pendek"}, format="json").data)
        self.assertEqual(self.client.post("/api/pesan/", {**self.data, "situs_web": "http://spam"}, format="json").status_code, 400)
        self.assertEqual(PesanMasuk.objects.count(), 0)

    def test_admin_tandai_dibaca(self):
        pesan = PesanMasuk.objects.create(**self.data)
        self.masuk()
        self.assertEqual(len(self.client.get("/api/kelola/pesan/?status=belum").data), 1)
        self.assertEqual(self.client.patch(f"/api/kelola/pesan/{pesan.pk}/", {"sudah_dibaca": True}, format="json").status_code, 200)
        self.assertEqual(self.client.patch(f"/api/kelola/pesan/{pesan.pk}/", {"pesan": "ubah"}, format="json").status_code, 400)
        ringkasan = self.client.get("/api/kelola/ringkasan/").data
        self.assertEqual(ringkasan["pesan"], {"total": 1, "belum_dibaca": 0})


class AksesAdminTest(DasarTest):
    def test_login_hanya_staf(self):
        res = self.masuk("staf")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["user"]["peran"], "Admin")
        self.assertEqual(self.client.post("/api/auth/token/", {"username": "biasa", "password": "Rahasia-Kuat-123"}, format="json").status_code, 403)
        self.assertEqual(self.client.post("/api/auth/token/", {"username": "staf", "password": "salah"}, format="json").status_code, 401)

    def test_me_dan_logout_mencabut_refresh(self):
        self.assertEqual(self.client.get("/api/auth/me/").status_code, 401)
        res = self.masuk()
        self.assertEqual(self.client.get("/api/auth/me/").data["username"], "staf")
        self.assertEqual(self.client.post("/api/auth/logout/", {"refresh": res.data["refresh"]}, format="json").status_code, 200)
        self.assertEqual(self.client.post("/api/auth/token/refresh/", {"refresh": res.data["refresh"]}, format="json").status_code, 401)

    def test_staf_tidak_bisa_kelola_akun(self):
        self.masuk("staf")
        self.assertEqual(self.client.get("/api/kelola/akun/").status_code, 200)
        self.assertEqual(self.client.post("/api/kelola/akun/", {"username": "baru"}, format="json").status_code, 403)

    def test_superadmin_tambah_dan_cabut_akses(self):
        self.masuk("super")
        res = self.client.post("/api/kelola/akun/", {"username": "baru", "password": "Rahasia-Kuat-123", "password_ulang": "Rahasia-Kuat-123"}, format="json")
        self.assertEqual(res.status_code, 201, res.data)
        self.assertTrue(res.data["is_staff"])
        self.assertIn("password", self.client.post("/api/kelola/akun/", {"username": "lemah", "password": "123", "password_ulang": "123"}, format="json").data)
        sesi_staf = self.client_class().post("/api/auth/token/", {"username": "staf", "password": "Rahasia-Kuat-123"}, format="json").data
        res = self.client.patch(f"/api/kelola/akun/{self.staf.pk}/", {"is_active": False}, format="json")
        self.assertEqual(res.status_code, 200, res.data)
        self.assertFalse(res.data["is_active"])
        self.assertEqual(self.client_class().post("/api/auth/token/refresh/", {"refresh": sesi_staf["refresh"]}, format="json").status_code, 401)
        self.assertEqual(self.client.patch(f"/api/kelola/akun/{self.super.pk}/", {"is_active": False}, format="json").status_code, 400)
        self.assertEqual(self.client.patch(f"/api/kelola/akun/{self.staf.pk}/", {"username": "x"}, format="json").status_code, 400)


class BeritaTest(DasarTest):
    def buat(self, judul, **kwargs):
        return Berita.objects.create(**{"judul": judul, "isi": "Isi berita.", "status": Berita.Status.TERBIT, "tanggal_terbit": timezone.now() - timedelta(hours=1), **kwargs})

    def test_semua_endpoint_publik_200(self):
        for url in ("profil", "pengurus", "amal-usaha", "layanan", "berita", "agenda", "agenda/?waktu=akan-datang", "agenda/?waktu=selesai", "tautan", "unduhan", "schema", "docs"):
            alamat = f"/api/{url}" if "?" in url else f"/api/{url}/"
            self.assertEqual(self.client.get(alamat).status_code, 200, alamat)

    def test_draf_dan_masa_depan_tersembunyi(self):
        self.buat("Berita terbit")
        draf = self.buat("Berita draf", status=Berita.Status.DRAF)
        nanti = self.buat("Berita nanti", tanggal_terbit=timezone.now() + timedelta(days=1))
        self.assertEqual([b["judul"] for b in self.client.get("/api/berita/").data["results"]], ["Berita terbit"])
        for berita in (draf, nanti):
            self.assertEqual(self.client.get(f"/api/berita/{berita.slug}/").status_code, 404)

    def test_berita_terjadwal_tampil_setelah_waktunya(self):
        """Batas waktu dihitung per permintaan, bukan sekali saat server menyala."""
        berita = self.buat("Berita terjadwal", tanggal_terbit=timezone.now() + timedelta(hours=1))
        self.assertEqual(self.client.get(f"/api/berita/{berita.slug}/").status_code, 404)
        with mock.patch("content.models.timezone.now", return_value=timezone.now() + timedelta(hours=2)):
            self.assertEqual(self.client.get(f"/api/berita/{berita.slug}/").status_code, 200)

    def test_pagination_dan_pencarian(self):
        for i in range(8): self.buat(f"Pengajian ke-{i}")
        self.buat("Bakti sosial")
        res = self.client.get("/api/berita/").data
        self.assertEqual((res["count"], len(res["results"])), (9, 6))
        self.assertEqual(len(self.client.get("/api/berita/?page=2").data["results"]), 3)
        self.assertEqual(self.client.get("/api/berita/?search=bakti").data["count"], 1)

    def test_slug_tetap_unik(self):
        self.assertEqual([self.buat("Judul sama").slug, self.buat("Judul sama").slug], ["judul-sama", "judul-sama-2"])

    def test_kelola_401_dan_403(self):
        self.assertEqual(self.client.get("/api/kelola/berita/").status_code, 401)
        self.assertEqual(self.client.post("/api/kelola/berita/", {"judul": "Berita baru"}).status_code, 401)
        self.client.force_authenticate(self.biasa)
        self.assertEqual(self.client.post("/api/kelola/berita/", {"judul": "Berita baru"}).status_code, 403)

    def test_staf_crud_berita_bergambar(self):
        self.masuk()
        res = self.client.post("/api/kelola/berita/", {"judul": "Berita baru", "isi": "Isi", "status": "terbit", "gambar_sampul": gambar()}, format="multipart")
        self.assertEqual(res.status_code, 201, res.data)
        self.assertTrue(res.data["gambar_sampul"].startswith("http"))
        url = f"/api/kelola/berita/{res.data['slug']}/"
        self.assertEqual(self.client.get("/api/berita/").data["count"], 1)
        res = self.client.patch(url, {"status": "draf", "hapus_foto": "true"}, format="multipart")
        self.assertEqual(res.status_code, 200, res.data)
        self.assertIsNone(res.data["gambar_sampul"])
        self.assertEqual(self.client.get("/api/kelola/berita/").data[0]["status"], "draf")
        self.assertEqual(self.client.get("/api/berita/").data["count"], 0)
        self.assertEqual(self.client.delete(url).status_code, 204)

    def test_seed_data_mengisi_semua_tabel(self):
        call_command("seed_data", stdout=io.StringIO())
        self.assertEqual((AmalUsaha.objects.count(), Berita.objects.count(), Agenda.objects.count(), TautanTerkait.objects.count()), (7, 3, 3, 3))
        for berita in Berita.objects.all(): self.assertTrue(berita.gambar_sampul.storage.exists(berita.gambar_sampul.name))

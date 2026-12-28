import re

from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.utils import timezone
from django.utils.text import slugify

# Nilai yang dianggap "belum tersedia": kosong atau isian sementara seperti "Xxx".
PLACEHOLDER_RE = re.compile(r"^\s*x{2,}\s*$", re.IGNORECASE)


def belum_tersedia(value):
    return not (value or "").strip() or bool(PLACEHOLDER_RE.match(value))

class Profil(models.Model):
    class Jenis(models.TextChoices):
        PRM = "PRM", "PRM"
        PENDIDIKAN = "AUM pendidikan", "AUM pendidikan"
        KESEHATAN = "AUM kesehatan", "AUM kesehatan"
        SOSIAL = "AUM sosial", "AUM sosial"
        EKONOMI = "AUM ekonomi", "AUM ekonomi"
        LAINNYA = "AUM lainnya", "AUM lainnya"
    nama = models.CharField(max_length=200, blank=True)
    nama_singkat = models.CharField(max_length=100, blank=True)
    jenis = models.CharField(max_length=30, choices=Jenis.choices, blank=True)
    organisasi_induk = models.CharField(max_length=200, blank=True)
    tagline = models.CharField(max_length=250, blank=True)
    tentang = models.TextField(blank=True)
    sejarah = models.TextField(blank=True)
    visi = models.TextField(blank=True)
    misi = models.TextField(blank=True, help_text="Satu misi per baris")
    alamat = models.TextField(blank=True)
    telepon = models.CharField(max_length=40, blank=True)
    email = models.EmailField(blank=True)
    instagram = models.URLField(blank=True)
    jam_layanan = models.CharField(max_length=200, blank=True)
    gambar_utama = models.ImageField(upload_to="profil/", blank=True)
    angka_1_label = models.CharField(max_length=80, blank=True); angka_1_nilai = models.CharField(max_length=80, blank=True)
    angka_2_label = models.CharField(max_length=80, blank=True); angka_2_nilai = models.CharField(max_length=80, blank=True)
    angka_3_label = models.CharField(max_length=80, blank=True); angka_3_nilai = models.CharField(max_length=80, blank=True)
    class Meta: verbose_name = "Profil"; verbose_name_plural = "Profil"
    def __str__(self): return self.nama or "Profil (belum diisi)"

class Pengurus(models.Model):
    # Bagian struktur mengikuti urutan lampiran SK kepengurusan.
    class Tingkat(models.IntegerChoices):
        PENASEHAT = 1, "Penasehat"
        KETUA = 2, "Ketua"
        SEKRETARIS_BENDAHARA = 3, "Sekretaris & bendahara"
        ANGGOTA = 4, "Anggota"
        SEKSI = 5, "Seksi"
    nama = models.CharField(max_length=180, blank=True, help_text="Lengkap dengan gelar. Kosongkan atau isi Xxx bila nama belum tersedia.")
    jabatan = models.CharField(max_length=120, help_text="Tulis seperti di SK, mis. Ketua, Sekretaris, atau Seksi Pendidikan. Jabatan yang sama dikelompokkan dan diberi nomor urut.")
    tingkat = models.PositiveSmallIntegerField("bagian struktur", choices=Tingkat.choices, default=Tingkat.SEKSI, help_text="Bagian pada bagan struktur organisasi.")
    periode = models.CharField(max_length=40, blank=True, help_text="Mis. Muktamar 48")
    foto = models.ImageField(upload_to="pengurus/", blank=True)
    urutan = models.PositiveIntegerField(default=0, help_text="Angka kecil tampil lebih dahulu; menentukan nomor urut dalam jabatan.")
    class Meta: ordering = ["tingkat", "urutan", "id"]; verbose_name = "Pengurus"; verbose_name_plural = "Pengurus"
    def __str__(self): return f"{self.jabatan} — {self.nama or 'nama belum tersedia'}"

class AmalUsaha(models.Model):
    class Bidang(models.TextChoices):
        PENDIDIKAN = "pendidikan", "Pendidikan"
        KESEHATAN = "kesehatan", "Kesehatan"
        SOSIAL = "sosial", "Sosial"
        EKONOMI = "ekonomi", "Ekonomi"
        LAINNYA = "lainnya", "Lainnya"
    nama = models.CharField(max_length=200, help_text="Isi Xxx bila nama unit belum tersedia.")
    bidang = models.CharField(max_length=20, choices=Bidang.choices, default=Bidang.PENDIDIKAN)
    jenis = models.CharField(max_length=120, blank=True, help_text="Mis. SD, SMP, klinik, panti asuhan, BMT.")
    pimpinan = models.CharField("pimpinan unit", max_length=180, blank=True, help_text="Nama kepala/direktur unit.")
    deskripsi = models.TextField(blank=True)
    alamat = models.TextField(blank=True)
    maps_url = models.URLField("tautan Google Maps", blank=True)
    telepon = models.CharField(max_length=40, blank=True)
    email = models.EmailField(blank=True)
    situs = models.URLField("situs web", blank=True)
    tahun_berdiri = models.PositiveSmallIntegerField(null=True, blank=True, validators=[MinValueValidator(1900), MaxValueValidator(2100)])
    foto = models.ImageField(upload_to="amal-usaha/", blank=True)
    urutan = models.PositiveIntegerField(default=0, help_text="Angka kecil tampil lebih dahulu.")
    class Meta: ordering = ["urutan", "nama", "id"]; verbose_name = "Amal usaha"; verbose_name_plural = "Amal usaha"
    def __str__(self): return f"{self.nama} ({self.get_bidang_display()})"

class Layanan(models.Model):
    nama = models.CharField(max_length=180)
    slug = models.SlugField(max_length=200, unique=True, blank=True)
    ringkasan = models.CharField(max_length=300, blank=True)
    deskripsi = models.TextField(blank=True)
    form_url = models.URLField(blank=True, verbose_name="Tautan formulir")
    gambar = models.ImageField(upload_to="layanan/", blank=True)
    urutan = models.PositiveIntegerField(default=0)
    class Meta: ordering = ["urutan", "nama"]
    def save(self, *args, **kwargs):
        self.slug = unique_slug(type(self), self.slug or self.nama, self.pk)
        super().save(*args, **kwargs)
    def __str__(self): return self.nama

class BeritaQuerySet(models.QuerySet):
    def terbit(self): return self.filter(status=Berita.Status.TERBIT, tanggal_terbit__lte=timezone.now())

class Berita(models.Model):
    class Status(models.TextChoices):
        DRAF = "draf", "Draf"
        TERBIT = "terbit", "Terbit"
    judul = models.CharField(max_length=220)
    slug = models.SlugField(max_length=240, unique=True, blank=True)
    ringkasan = models.CharField(max_length=350, blank=True)
    isi = models.TextField(blank=True)
    source_url = models.URLField("tautan sumber berita", blank=True)
    gambar_sampul = models.ImageField(upload_to="berita/", blank=True)
    tanggal_terbit = models.DateTimeField(default=timezone.now)
    status = models.CharField(max_length=10, choices=Status.choices, default=Status.DRAF)
    objects = BeritaQuerySet.as_manager()
    class Meta: ordering = ["-tanggal_terbit", "-id"]
    def save(self, *args, **kwargs):
        self.slug = unique_slug(type(self), self.slug or self.judul, self.pk)
        super().save(*args, **kwargs)
    def __str__(self): return self.judul

class Agenda(models.Model):
    nama_kegiatan = models.CharField(max_length=200)
    waktu_mulai = models.DateTimeField()
    waktu_selesai = models.DateTimeField(blank=True, null=True)
    tempat = models.CharField(max_length=200, blank=True)
    keterangan = models.TextField(blank=True)
    class Meta: ordering = ["waktu_mulai"]
    def __str__(self): return self.nama_kegiatan

class PesanMasuk(models.Model):
    nama = models.CharField(max_length=120)
    email = models.EmailField()
    subjek = models.CharField(max_length=180)
    pesan = models.TextField()
    waktu_kirim = models.DateTimeField(auto_now_add=True)
    sudah_dibaca = models.BooleanField(default=False)
    class Meta: ordering = ["-waktu_kirim"]
    def __str__(self): return f"{self.subjek} — {self.nama}"

class TautanTerkait(models.Model):
    nama = models.CharField(max_length=120)
    url = models.URLField()
    urutan = models.PositiveIntegerField(default=0)
    class Meta: ordering = ["urutan", "nama"]; verbose_name = "Tautan terkait"; verbose_name_plural = "Tautan terkait"
    def __str__(self): return self.nama

class Unduhan(models.Model):
    nama = models.CharField(max_length=180)
    keterangan = models.CharField(max_length=300, blank=True)
    file = models.FileField(upload_to="unduhan/", blank=True)
    url = models.URLField(blank=True, verbose_name="Tautan berkas")
    urutan = models.PositiveIntegerField(default=0)
    class Meta: ordering = ["urutan", "nama", "id"]; verbose_name = "Unduhan"; verbose_name_plural = "Unduhan"
    def __str__(self): return self.nama

def unique_slug(model, value, exclude_pk=None):
    base = slugify(value) or "konten"
    candidate, suffix = base, 2
    matches = model.objects.filter(slug=candidate)
    if exclude_pk is not None: matches = matches.exclude(pk=exclude_pk)
    while matches.exists():
        candidate = f"{base}-{suffix}"; suffix += 1
        matches = model.objects.filter(slug=candidate)
        if exclude_pk is not None: matches = matches.exclude(pk=exclude_pk)
    return candidate

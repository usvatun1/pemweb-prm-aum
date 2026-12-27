from django.contrib import admin
from django import forms
from .models import Profil, Pengurus, Layanan, Berita, Agenda, PesanMasuk, TautanTerkait, AmalUsaha, Unduhan

class SingletonAdmin(admin.ModelAdmin):
    def has_add_permission(self, request): return not Profil.objects.exists() and super().has_add_permission(request)
    def has_delete_permission(self, request, obj=None): return False

@admin.register(Profil)
class ProfilAdmin(SingletonAdmin):
    list_display = ["nama", "nama_singkat", "jenis", "organisasi_induk"]
    search_fields = ["nama", "nama_singkat", "organisasi_induk"]

@admin.register(Pengurus)
class PengurusAdmin(admin.ModelAdmin):
    list_display = ["jabatan", "nama", "tingkat", "periode", "urutan"]; list_editable = ["urutan"]
    search_fields = ["nama", "jabatan"]; list_filter = ["tingkat", "periode"]

@admin.register(AmalUsaha)
class AmalUsahaAdmin(admin.ModelAdmin):
    list_display = ["nama", "bidang", "jenis", "pimpinan", "telepon", "urutan"]; list_editable = ["urutan"]
    fields = ["nama", "bidang", "jenis", "pimpinan", "deskripsi", "alamat", "maps_url", "telepon", "email", "situs", "tahun_berdiri", "foto", "urutan"]
    search_fields = ["nama", "jenis", "alamat", "pimpinan"]; list_filter = ["bidang"]

@admin.register(Layanan)
class LayananAdmin(admin.ModelAdmin):
    list_display = ["nama", "slug", "form_url", "urutan"]; search_fields = ["nama"]; prepopulated_fields = {"slug": ("nama",)}

@admin.register(Berita)
class BeritaAdmin(admin.ModelAdmin):
    list_display = ["judul", "status", "tanggal_terbit"]; search_fields = ["judul", "isi"]; list_filter = ["status"]; date_hierarchy = "tanggal_terbit"; prepopulated_fields = {"slug": ("judul",)}
    fields = ["judul", "slug", "ringkasan", "isi", "source_url", "gambar_sampul", "tanggal_terbit", "status"]

@admin.register(Agenda)
class AgendaAdmin(admin.ModelAdmin):
    class Form(forms.ModelForm):
        waktu_mulai = forms.DateTimeField(
            input_formats=["%Y-%m-%dT%H:%M", "%Y-%m-%d %H:%M:%S"],
            widget=forms.DateTimeInput(
                attrs={"type": "datetime-local"},
                format="%Y-%m-%dT%H:%M",
            ),
            help_text="Pilih tanggal dan jam melalui kontrol kalender/jam.",
        )

        class Meta:
            model = Agenda
            fields = "__all__"

    form = Form
    list_display = ["nama_kegiatan", "waktu_mulai", "tempat"]; search_fields = ["nama_kegiatan", "tempat"]; list_filter = ["waktu_mulai"]

@admin.register(PesanMasuk)
class PesanMasukAdmin(admin.ModelAdmin):
    list_display = ["subjek", "nama", "email", "waktu_kirim", "sudah_dibaca"]; search_fields = ["nama", "email", "subjek", "pesan"]; list_filter = ["sudah_dibaca", "waktu_kirim"]; readonly_fields = [f.name for f in PesanMasuk._meta.fields]
    def has_add_permission(self, request): return False
    def has_change_permission(self, request, obj=None): return request.method in ("GET", "HEAD")
    def has_delete_permission(self, request, obj=None): return False

@admin.register(TautanTerkait)
class TautanAdmin(admin.ModelAdmin):
    list_display = ["nama", "url", "urutan"]; search_fields = ["nama"]

@admin.register(Unduhan)
class UnduhanAdmin(admin.ModelAdmin):
    list_display = ["nama", "file", "url", "urutan"]; list_editable = ["urutan"]
    search_fields = ["nama", "keterangan"]

admin.site.site_header = "Admin Website PRM Jebres Timur"
admin.site.site_title = "Admin PRM Jebres Timur"
admin.site.index_title = "Pengelolaan konten"

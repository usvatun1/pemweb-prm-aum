from django.contrib import admin
from .models import Profil, Pengurus, Layanan, Berita, Agenda, PesanMasuk, TautanTerkait

class SingletonAdmin(admin.ModelAdmin):
    def has_add_permission(self, request): return not Profil.objects.exists() and super().has_add_permission(request)
    def has_delete_permission(self, request, obj=None): return False

@admin.register(Profil)
class ProfilAdmin(SingletonAdmin):
    list_display = ["nama", "nama_singkat", "jenis", "organisasi_induk"]
    search_fields = ["nama", "nama_singkat", "organisasi_induk"]

@admin.register(Pengurus)
class PengurusAdmin(admin.ModelAdmin):
    list_display = ["nama", "jabatan", "periode", "urutan"]; search_fields = ["nama", "jabatan"]; list_filter = ["periode"]

@admin.register(Layanan)
class LayananAdmin(admin.ModelAdmin):
    list_display = ["nama", "slug", "urutan"]; search_fields = ["nama"]; prepopulated_fields = {"slug": ("nama",)}

@admin.register(Berita)
class BeritaAdmin(admin.ModelAdmin):
    list_display = ["judul", "status", "tanggal_terbit"]; search_fields = ["judul", "isi"]; list_filter = ["status"]; date_hierarchy = "tanggal_terbit"; prepopulated_fields = {"slug": ("judul",)}

@admin.register(Agenda)
class AgendaAdmin(admin.ModelAdmin):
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

admin.site.site_header = "Admin Website PRM/AUM"
admin.site.site_title = "Admin PRM/AUM"
admin.site.index_title = "Pengelolaan konten"

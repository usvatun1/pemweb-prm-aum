from rest_framework import serializers
from .models import Profil, Pengurus, Layanan, Berita, Agenda, PesanMasuk, TautanTerkait

class AbsoluteImageMixin:
    def absolute_image(self, field):
        if not field: return None
        request = self.context.get("request")
        return request.build_absolute_uri(field.url) if request else field.url

class ProfilSerializer(serializers.ModelSerializer, AbsoluteImageMixin):
    gambar_utama = serializers.SerializerMethodField()
    class Meta: model = Profil; fields = "__all__"
    def get_gambar_utama(self, obj): return self.absolute_image(obj.gambar_utama)

class PengurusSerializer(serializers.ModelSerializer, AbsoluteImageMixin):
    foto = serializers.SerializerMethodField()
    class Meta: model = Pengurus; fields = "__all__"
    def get_foto(self, obj): return self.absolute_image(obj.foto)

class LayananSerializer(serializers.ModelSerializer, AbsoluteImageMixin):
    gambar = serializers.SerializerMethodField()
    class Meta: model = Layanan; fields = "__all__"
    def get_gambar(self, obj): return self.absolute_image(obj.gambar)

class BeritaSerializer(serializers.ModelSerializer, AbsoluteImageMixin):
    gambar_sampul = serializers.SerializerMethodField()
    class Meta: model = Berita; fields = "__all__"
    def get_gambar_sampul(self, obj): return self.absolute_image(obj.gambar_sampul)

class AgendaSerializer(serializers.ModelSerializer):
    class Meta: model = Agenda; fields = "__all__"

class PesanMasukSerializer(serializers.ModelSerializer):
    class Meta: model = PesanMasuk; fields = "__all__"; read_only_fields = ["waktu_kirim", "sudah_dibaca"]
    def validate_pesan(self, value):
        if len(value.strip()) < 20: raise serializers.ValidationError("Pesan minimal 20 karakter.")
        return value

class PesanKelolaSerializer(serializers.ModelSerializer):
    class Meta: model = PesanMasuk; fields = ["id", "nama", "email", "subjek", "pesan", "waktu_kirim", "sudah_dibaca"]; read_only_fields = ["id", "nama", "email", "subjek", "pesan", "waktu_kirim"]

class TautanTerkaitSerializer(serializers.ModelSerializer):
    class Meta: model = TautanTerkait; fields = "__all__"

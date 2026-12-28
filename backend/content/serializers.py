from django.contrib.auth import get_user_model, password_validation
from django.contrib.auth.models import update_last_login
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import exceptions, serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer, TokenObtainSerializer
from rest_framework_simplejwt.settings import api_settings as jwt_settings
from .models import Profil, Pengurus, Layanan, Berita, Agenda, PesanMasuk, TautanTerkait, AmalUsaha, Unduhan

User = get_user_model()
MAKS_FOTO = 2 * 1024 * 1024  # 2 MB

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
    tingkat_label = serializers.CharField(source="get_tingkat_display", read_only=True)
    class Meta: model = Pengurus; fields = ["id", "nama", "jabatan", "tingkat", "tingkat_label", "periode", "foto", "urutan"]
    def get_foto(self, obj): return self.absolute_image(obj.foto)

class AmalUsahaSerializer(serializers.ModelSerializer, AbsoluteImageMixin):
    foto = serializers.SerializerMethodField()
    bidang_label = serializers.CharField(source="get_bidang_display", read_only=True)
    class Meta: model = AmalUsaha; fields = ["id", "nama", "bidang", "bidang_label", "jenis", "pimpinan", "deskripsi", "alamat", "maps_url", "telepon", "email", "situs", "tahun_berdiri", "foto", "urutan"]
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
    # Honeypot: kolom tersembunyi di formulir. Manusia tidak mengisinya, bot biasanya mengisi.
    situs_web = serializers.CharField(write_only=True, required=False, allow_blank=True)
    class Meta: model = PesanMasuk; fields = ["id", "nama", "email", "subjek", "pesan", "waktu_kirim", "sudah_dibaca", "situs_web"]; read_only_fields = ["waktu_kirim", "sudah_dibaca"]
    def validate_nama(self, value):
        if not value.strip(): raise serializers.ValidationError("Nama wajib diisi.")
        return value.strip()
    def validate_subjek(self, value):
        if not value.strip(): raise serializers.ValidationError("Subjek wajib diisi.")
        return value.strip()
    def validate_pesan(self, value):
        if len(value.strip()) < 20: raise serializers.ValidationError("Pesan minimal 20 karakter.")
        if len(value) > 3000: raise serializers.ValidationError("Pesan maksimal 3000 karakter.")
        return value.strip()
    def validate(self, attrs):
        if attrs.pop("situs_web", ""): raise serializers.ValidationError("Pesan tidak dapat diproses.")
        return attrs

class PesanKelolaSerializer(serializers.ModelSerializer):
    class Meta: model = PesanMasuk; fields = ["id", "nama", "email", "subjek", "pesan", "waktu_kirim", "sudah_dibaca"]; read_only_fields = ["id", "nama", "email", "subjek", "pesan", "waktu_kirim"]

class TautanTerkaitSerializer(serializers.ModelSerializer):
    class Meta: model = TautanTerkait; fields = "__all__"

class UnduhanSerializer(serializers.ModelSerializer):
    file = serializers.SerializerMethodField()
    class Meta: model = Unduhan; fields = ["id", "nama", "keterangan", "file", "url", "urutan"]
    def get_file(self, obj):
        if not obj.file: return ""
        request = self.context.get("request")
        return request.build_absolute_uri(obj.file.url) if request else obj.file.url

# ---------- Pengelolaan konten oleh admin (bisa unggah & hapus foto) ----------

def cek_ukuran_foto(value):
    if value and value.size > MAKS_FOTO: raise serializers.ValidationError("Ukuran foto maksimal 2 MB.")
    return value

class FotoKelolaMixin(serializers.Serializer):
    kolom_foto = "foto"
    hapus_foto = serializers.BooleanField(write_only=True, required=False, default=False)

    def validate_foto(self, value): return cek_ukuran_foto(value)

    def create(self, validated_data):
        validated_data.pop("hapus_foto", None)
        return super().create(validated_data)

    def update(self, instance, validated_data):
        hapus = validated_data.pop("hapus_foto", False)
        kolom = self.kolom_foto
        foto = getattr(instance, kolom)
        foto_lama = foto.name if foto else ""
        if hapus and kolom not in validated_data: validated_data[kolom] = ""
        instance = super().update(instance, validated_data)
        foto_baru = getattr(instance, kolom)
        if foto_lama and foto_baru.name != foto_lama:
            foto_baru.storage.delete(foto_lama)
        return instance

class PengurusKelolaSerializer(FotoKelolaMixin, serializers.ModelSerializer):
    tingkat_label = serializers.CharField(source="get_tingkat_display", read_only=True)
    class Meta: model = Pengurus; fields = ["id", "nama", "jabatan", "tingkat", "tingkat_label", "periode", "foto", "hapus_foto", "urutan"]

class AmalUsahaKelolaSerializer(FotoKelolaMixin, serializers.ModelSerializer):
    bidang_label = serializers.CharField(source="get_bidang_display", read_only=True)
    class Meta: model = AmalUsaha; fields = ["id", "nama", "bidang", "bidang_label", "jenis", "pimpinan", "deskripsi", "alamat", "maps_url", "telepon", "email", "situs", "tahun_berdiri", "foto", "hapus_foto", "urutan"]

class BeritaKelolaSerializer(FotoKelolaMixin, serializers.ModelSerializer):
    kolom_foto = "gambar_sampul"
    status_label = serializers.CharField(source="get_status_display", read_only=True)
    class Meta: model = Berita; fields = ["id", "judul", "slug", "ringkasan", "isi", "source_url", "gambar_sampul", "hapus_foto", "tanggal_terbit", "status", "status_label"]
    def validate_gambar_sampul(self, value): return cek_ukuran_foto(value)
    def validate_judul(self, value):
        if len(value.strip()) < 5: raise serializers.ValidationError("Judul minimal 5 karakter.")
        return value.strip()

# ---------- Akun & akses admin ----------

class AkunSerializer(serializers.ModelSerializer):
    nama = serializers.SerializerMethodField()
    peran = serializers.SerializerMethodField()
    class Meta:
        model = User
        fields = ["id", "username", "nama", "first_name", "last_name", "email", "peran", "is_active", "is_staff", "is_superuser", "last_login", "date_joined"]
        read_only_fields = fields
    def get_nama(self, obj): return obj.get_full_name() or obj.username
    def get_peran(self, obj):
        if obj.is_superuser: return "Superadmin"
        return "Admin" if obj.is_staff else "Tanpa akses admin"

class AkunBaruSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, style={"input_type": "password"})
    password_ulang = serializers.CharField(write_only=True, style={"input_type": "password"})
    class Meta: model = User; fields = ["username", "first_name", "last_name", "email", "password", "password_ulang"]
    def validate(self, attrs):
        if attrs["password"] != attrs.pop("password_ulang"):
            raise serializers.ValidationError({"password_ulang": "Konfirmasi kata sandi tidak sama."})
        calon = User(username=attrs.get("username"), email=attrs.get("email", ""), first_name=attrs.get("first_name", ""), last_name=attrs.get("last_name", ""))
        try: password_validation.validate_password(attrs["password"], user=calon)
        except DjangoValidationError as error: raise serializers.ValidationError({"password": list(error.messages)})
        return attrs
    def create(self, validated_data):
        return User.objects.create_user(**validated_data, is_staff=True)

class AdminTokenSerializer(TokenObtainPairSerializer):
    """Login JWT khusus panel admin: hanya akun staf aktif yang mendapat token."""
    default_error_messages = {"no_active_account": "Nama pengguna atau kata sandi salah."}

    def validate(self, attrs):
        data = TokenObtainSerializer.validate(self, attrs)  # autentikasi, mengisi self.user
        if not self.user.is_staff:
            raise exceptions.PermissionDenied("Akun ini tidak memiliki akses ke panel admin.")
        refresh = self.get_token(self.user)
        data["refresh"], data["access"] = str(refresh), str(refresh.access_token)
        if jwt_settings.UPDATE_LAST_LOGIN: update_last_login(None, self.user)
        data["user"] = AkunSerializer(self.user).data
        return data

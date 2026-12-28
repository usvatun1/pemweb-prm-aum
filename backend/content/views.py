from django.contrib.auth import get_user_model
from django.db.models import Count, Q
from django.utils import timezone
from rest_framework import viewsets, mixins, status, filters, serializers
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny
from rest_framework_simplejwt.token_blacklist.models import BlacklistedToken, OutstandingToken
from rest_framework_simplejwt.views import TokenBlacklistView, TokenObtainPairView
from .models import Profil, Pengurus, Layanan, Berita, Agenda, PesanMasuk, TautanTerkait, AmalUsaha, Unduhan
from .serializers import (ProfilSerializer, PengurusSerializer, LayananSerializer, BeritaSerializer, AgendaSerializer, PesanMasukSerializer, PesanKelolaSerializer, TautanTerkaitSerializer, UnduhanSerializer,
                          AmalUsahaSerializer, PengurusKelolaSerializer, AmalUsahaKelolaSerializer, BeritaKelolaSerializer, AkunSerializer, AkunBaruSerializer, AdminTokenSerializer)
from .permissions import IsStaffUser, IsSuperUser
from .pagination import BeritaPagination
from .throttles import PesanThrottle, LoginThrottle

User = get_user_model()
NAMA_KOSONG = Q(nama="") | Q(nama__iregex=r"^\s*x{2,}\s*$")  # sama dengan models.belum_tersedia

class ProfilViewSet(viewsets.ViewSet):
    permission_classes = [AllowAny]
    def list(self, request):
        obj = Profil.objects.first()
        if obj is None: return Response({})
        return Response(ProfilSerializer(obj, context={"request": request}).data)

class PengurusViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Pengurus.objects.all(); serializer_class = PengurusSerializer

class AmalUsahaViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = AmalUsahaSerializer; filter_backends = [filters.SearchFilter]; search_fields = ["nama", "jenis", "alamat", "deskripsi"]
    def get_queryset(self):
        qs = AmalUsaha.objects.all(); bidang = self.request.query_params.get("bidang")
        return qs.filter(bidang=bidang) if bidang else qs

class LayananViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Layanan.objects.all(); serializer_class = LayananSerializer; lookup_field = "slug"

class BeritaPublikViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = BeritaSerializer; lookup_field = "slug"
    pagination_class = BeritaPagination; filter_backends = [filters.SearchFilter]; search_fields = ["judul", "isi"]
    # Dihitung per permintaan: bila ditulis sebagai atribut kelas, "sekarang" membeku pada saat server menyala.
    def get_queryset(self): return Berita.objects.terbit()

class AgendaViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Agenda.objects.all(); serializer_class = AgendaSerializer
    def get_queryset(self):
        qs = Agenda.objects.all(); waktu = self.request.query_params.get("waktu")
        if waktu == "akan-datang": return qs.filter(waktu_mulai__gte=timezone.now()).order_by("waktu_mulai")
        if waktu == "selesai": return qs.filter(waktu_mulai__lt=timezone.now()).order_by("-waktu_mulai")
        return qs

class TautanViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = TautanTerkait.objects.all(); serializer_class = TautanTerkaitSerializer

class UnduhanViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Unduhan.objects.all(); serializer_class = UnduhanSerializer

class PesanPublikViewSet(mixins.CreateModelMixin, viewsets.GenericViewSet):
    queryset = PesanMasuk.objects.all(); serializer_class = PesanMasukSerializer
    permission_classes = [AllowAny]; throttle_classes = [PesanThrottle]; http_method_names = ["post", "options"]

# ---------- Autentikasi admin ----------

class AdminLoginView(TokenObtainPairView):
    """POST username & password → token JWT. Akun non-staf ditolak (403)."""
    serializer_class = AdminTokenSerializer; throttle_classes = [LoginThrottle]

class AdminLogoutView(TokenBlacklistView):
    """POST refresh token → token dicabut sehingga tidak bisa dipakai lagi."""

class AkunSayaView(APIView):
    permission_classes = [IsStaffUser]
    def get(self, request): return Response(AkunSerializer(request.user).data)

# ---------- Panel admin ----------


class KelolaPesanViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin, mixins.UpdateModelMixin, viewsets.GenericViewSet):
    serializer_class = PesanKelolaSerializer; permission_classes = [IsStaffUser]; http_method_names = ["get", "patch", "head", "options"]
    def get_queryset(self):
        qs = PesanMasuk.objects.all(); status_baca = self.request.query_params.get("status")
        if status_baca == "belum": return qs.filter(sudah_dibaca=False)
        if status_baca == "sudah": return qs.filter(sudah_dibaca=True)
        return qs
    def partial_update(self, request, *args, **kwargs):
        allowed = {"sudah_dibaca"}
        if set(request.data.keys()) - allowed: return Response({"detail": "Hanya status sudah_dibaca yang dapat diubah."}, status=status.HTTP_400_BAD_REQUEST)
        return super().partial_update(request, *args, **kwargs)

class HapusFotoMixin:
    kolom_foto = "foto"
    def perform_destroy(self, instance):
        foto = getattr(instance, self.kolom_foto)
        if foto: foto.delete(save=False)
        instance.delete()

class KelolaBeritaViewSet(HapusFotoMixin, viewsets.ModelViewSet):
    """CRUD berita untuk staf, termasuk draf dan unggah gambar sampul."""
    queryset = Berita.objects.all(); serializer_class = BeritaKelolaSerializer; permission_classes = [IsStaffUser]; lookup_field = "slug"
    parser_classes = [JSONParser, MultiPartParser, FormParser]; kolom_foto = "gambar_sampul"

class KelolaPengurusViewSet(HapusFotoMixin, viewsets.ModelViewSet):
    queryset = Pengurus.objects.all(); serializer_class = PengurusKelolaSerializer; permission_classes = [IsStaffUser]
    parser_classes = [JSONParser, MultiPartParser, FormParser]

class KelolaAmalUsahaViewSet(HapusFotoMixin, viewsets.ModelViewSet):
    queryset = AmalUsaha.objects.all(); serializer_class = AmalUsahaKelolaSerializer; permission_classes = [IsStaffUser]
    parser_classes = [JSONParser, MultiPartParser, FormParser]

class KelolaAkunViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin, mixins.CreateModelMixin, mixins.UpdateModelMixin, viewsets.GenericViewSet):
    """Daftar akun (semua admin bisa melihat); tambah akun & ubah akses hanya superadmin."""
    queryset = User.objects.order_by("-is_superuser", "-is_staff", "username"); http_method_names = ["get", "post", "patch", "head", "options"]
    def get_permissions(self):
        return [IsSuperUser()] if self.action in ("create", "update", "partial_update") else [IsStaffUser()]
    def get_serializer_class(self):
        return AkunBaruSerializer if self.action == "create" else AkunSerializer
    def create(self, request, *args, **kwargs):
        serializer = AkunBaruSerializer(data=request.data); serializer.is_valid(raise_exception=True)
        return Response(AkunSerializer(serializer.save()).data, status=status.HTTP_201_CREATED)
    def partial_update(self, request, *args, **kwargs):
        akun = self.get_object(); fields = set(request.data.keys())
        if not fields or fields - {"is_active", "is_staff"}:
            return Response({"detail": "Hanya status aktif dan akses admin yang dapat diubah di sini."}, status=status.HTTP_400_BAD_REQUEST)
        if akun.pk == request.user.pk:
            return Response({"detail": "Anda tidak dapat mengubah akses akun sendiri."}, status=status.HTTP_400_BAD_REQUEST)
        if akun.is_superuser:
            return Response({"detail": "Akses superadmin hanya dapat diubah melalui Django Admin."}, status=status.HTTP_400_BAD_REQUEST)
        for field in fields: setattr(akun, field, serializers.BooleanField().to_internal_value(request.data[field]))
        akun.save(update_fields=sorted(fields))
        if not (akun.is_active and akun.is_staff):  # cabut semua sesi yang masih berjalan
            for token in OutstandingToken.objects.filter(user=akun): BlacklistedToken.objects.get_or_create(token=token)
        return Response(AkunSerializer(akun).data)

class RingkasanView(APIView):
    """Angka ringkas dan daftar data yang belum lengkap untuk halaman awal panel admin."""
    permission_classes = [IsStaffUser]
    PROFIL_WAJIB = ["nama", "tentang", "visi", "misi", "alamat", "telepon", "email"]
    def get(self, request):
        profil = Profil.objects.first()
        aum_belum_lengkap = AmalUsaha.objects.filter(NAMA_KOSONG | Q(alamat="") | (Q(telepon="") & Q(email="")))
        return Response({
            "pesan": PesanMasuk.objects.aggregate(total=Count("id"), belum_dibaca=Count("id", filter=Q(sudah_dibaca=False))),
            "pengurus": Pengurus.objects.aggregate(total=Count("id"), belum_bernama=Count("id", filter=NAMA_KOSONG)),
            "amal_usaha": {"total": AmalUsaha.objects.count(), "belum_lengkap": aum_belum_lengkap.count()},
            "profil": {"ada": profil is not None, "belum_diisi": [f for f in self.PROFIL_WAJIB if not (profil and getattr(profil, f))]},
            "berita": {"terbit": Berita.objects.terbit().count(), "draf": Berita.objects.filter(status=Berita.Status.DRAF).count()},
            "pesan_terbaru": PesanKelolaSerializer(PesanMasuk.objects.all()[:5], many=True).data,
        })

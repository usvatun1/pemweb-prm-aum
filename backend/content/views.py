from django.utils import timezone
from rest_framework import viewsets, mixins, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny
from .models import Profil, Pengurus, Layanan, Berita, Agenda, PesanMasuk, TautanTerkait
from .serializers import (ProfilSerializer, PengurusSerializer, LayananSerializer, BeritaSerializer, AgendaSerializer, PesanMasukSerializer, PesanKelolaSerializer, TautanTerkaitSerializer)
from .permissions import IsStaffUser
from .pagination import BeritaPagination
from .throttles import PesanThrottle

class ProfilViewSet(viewsets.ViewSet):
    permission_classes = [AllowAny]
    def list(self, request):
        obj = Profil.objects.first()
        if obj is None: return Response({})
        return Response(ProfilSerializer(obj, context={"request": request}).data)

class PengurusViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Pengurus.objects.all(); serializer_class = PengurusSerializer

class LayananViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Layanan.objects.all(); serializer_class = LayananSerializer; lookup_field = "slug"

class BeritaPublikViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Berita.objects.terbit(); serializer_class = BeritaSerializer; lookup_field = "slug"
    pagination_class = BeritaPagination; filter_backends = [filters.SearchFilter]; search_fields = ["judul", "isi"]

class AgendaViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Agenda.objects.all(); serializer_class = AgendaSerializer
    def get_queryset(self):
        qs = Agenda.objects.all(); waktu = self.request.query_params.get("waktu")
        if waktu == "akan-datang": return qs.filter(waktu_mulai__gte=timezone.now()).order_by("waktu_mulai")
        if waktu == "selesai": return qs.filter(waktu_mulai__lt=timezone.now()).order_by("-waktu_mulai")
        return qs

class TautanViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = TautanTerkait.objects.all(); serializer_class = TautanTerkaitSerializer

class PesanPublikViewSet(mixins.CreateModelMixin, viewsets.GenericViewSet):
    queryset = PesanMasuk.objects.all(); serializer_class = PesanMasukSerializer
    permission_classes = [AllowAny]; throttle_classes = [PesanThrottle]; http_method_names = ["post", "options"]

class KelolaBeritaViewSet(viewsets.ModelViewSet):
    queryset = Berita.objects.all(); serializer_class = BeritaSerializer; permission_classes = [IsStaffUser]; lookup_field = "slug"

class KelolaPesanViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin, mixins.UpdateModelMixin, viewsets.GenericViewSet):
    queryset = PesanMasuk.objects.all(); serializer_class = PesanKelolaSerializer; permission_classes = [IsStaffUser]; http_method_names = ["get", "patch", "head", "options"]
    def partial_update(self, request, *args, **kwargs):
        allowed = {"sudah_dibaca"}
        if set(request.data.keys()) - allowed: return Response({"detail": "Hanya status sudah_dibaca yang dapat diubah."}, status=status.HTTP_400_BAD_REQUEST)
        return super().partial_update(request, *args, **kwargs)

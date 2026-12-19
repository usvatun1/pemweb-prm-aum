from rest_framework.routers import DefaultRouter
from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView
from .views import (ProfilViewSet, PengurusViewSet, LayananViewSet, BeritaPublikViewSet, AgendaViewSet, TautanViewSet, PesanPublikViewSet, KelolaBeritaViewSet, KelolaPesanViewSet)

router = DefaultRouter()
router.register("profil", ProfilViewSet, basename="profil")
router.register("pengurus", PengurusViewSet, basename="pengurus")
router.register("layanan", LayananViewSet, basename="layanan")
router.register("berita", BeritaPublikViewSet, basename="berita")
router.register("agenda", AgendaViewSet, basename="agenda")
router.register("tautan", TautanViewSet, basename="tautan")
router.register("pesan", PesanPublikViewSet, basename="pesan")
router.register("kelola/berita", KelolaBeritaViewSet, basename="kelola-berita")
router.register("kelola/pesan", KelolaPesanViewSet, basename="kelola-pesan")

urlpatterns = router.urls + [
    path("auth/token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("auth/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("schema/", SpectacularAPIView.as_view(), name="schema"),
    path("docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="swagger-ui"),
]

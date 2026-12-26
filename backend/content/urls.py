from rest_framework.routers import DefaultRouter
from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView
from .views import (ProfilViewSet, PengurusViewSet, LayananViewSet, BeritaPublikViewSet, AgendaViewSet, TautanViewSet, UnduhanViewSet, PesanPublikViewSet, KelolaBeritaViewSet, KelolaPesanViewSet,
                    AmalUsahaViewSet, KelolaPengurusViewSet, KelolaAmalUsahaViewSet, KelolaAkunViewSet, AdminLoginView, AdminLogoutView, AkunSayaView, RingkasanView)

router = DefaultRouter()
router.register("profil", ProfilViewSet, basename="profil")
router.register("pengurus", PengurusViewSet, basename="pengurus")
router.register("amal-usaha", AmalUsahaViewSet, basename="amal-usaha")
router.register("layanan", LayananViewSet, basename="layanan")
router.register("berita", BeritaPublikViewSet, basename="berita")
router.register("agenda", AgendaViewSet, basename="agenda")
router.register("tautan", TautanViewSet, basename="tautan")
router.register("unduhan", UnduhanViewSet, basename="unduhan")
router.register("pesan", PesanPublikViewSet, basename="pesan")
router.register("kelola/berita", KelolaBeritaViewSet, basename="kelola-berita")
router.register("kelola/pesan", KelolaPesanViewSet, basename="kelola-pesan")
router.register("kelola/pengurus", KelolaPengurusViewSet, basename="kelola-pengurus")
router.register("kelola/amal-usaha", KelolaAmalUsahaViewSet, basename="kelola-amal-usaha")
router.register("kelola/akun", KelolaAkunViewSet, basename="kelola-akun")

urlpatterns = router.urls + [
    path("auth/token/", AdminLoginView.as_view(), name="token_obtain_pair"),
    path("auth/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("auth/logout/", AdminLogoutView.as_view(), name="token_logout"),
    path("auth/me/", AkunSayaView.as_view(), name="akun_saya"),
    path("kelola/ringkasan/", RingkasanView.as_view(), name="kelola_ringkasan"),
    path("schema/", SpectacularAPIView.as_view(), name="schema"),
    path("docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="swagger-ui"),
]

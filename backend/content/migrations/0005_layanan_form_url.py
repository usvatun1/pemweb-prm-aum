from django.db import migrations, models


LAYANAN = [
    ("wakaf", "Wakaf", "https://docs.google.com/forms/d/e/1FAIpQLSeFHHzKP4YTqQBsPga_DztBHmkn_kjMsru51FKNWLCIzYGADA/viewform", 1),
    ("pendaftaran-ktam-online", "Pendaftaran KTAM Online", "https://e-ktam.muhammadiyah.or.id/", 2),
    ("simpatisan-dan-volunteer", "Simpatisan dan Volunteer", "https://docs.google.com/forms/d/e/1FAIpQLSda338BlPxSXQUwC39HVG9LJvxHibB6xEFi5ERqiMg5wE_SLQ/viewform", 3),
    ("lowongan-takmir-masjid", "Lowongan Takmir masjid", "https://docs.google.com/forms/d/e/1FAIpQLSfrflRY3K0kVQv6huztH0h7WrHz_bVmJJBym-F3-_qwpGaG9Q/viewform", 4),
    ("surat-keringanan-biaya-sekolah", "Surat keringanan biaya sekolah", "https://docs.google.com/forms/d/e/1FAIpQLSeBjO_4zvVIsZlkIOkfMabeYWU4yIj0URsZoX2Kvvd3gpRu3A/viewform", 5),
    ("surat-rekomendasi-kerja", "Surat Rekomendasi kerja", "https://docs.google.com/forms/d/e/1FAIpQLSfnPaD6cvOWMscrMXyaMZvUtAdk0_OvVuaiBU4kamfyX0F3bA/viewform", 6),
    ("surat-pengabdian-masyarakat", "Surat Pengabdian Masyarakat", "https://docs.google.com/forms/d/e/1FAIpQLSfYbAktRyciwlbsGu5_WH1X9rXgo7eaAfNmBGQxvMmenvhJnA/viewform", 7),
]


def seed_layanan(apps, schema_editor):
    Layanan = apps.get_model("content", "Layanan")
    for slug, nama, form_url, urutan in LAYANAN:
        layanan = Layanan.objects.filter(nama__iexact=nama).first()
        if layanan is None:
            Layanan.objects.create(slug=slug, nama=nama, form_url=form_url, urutan=urutan)
        else:
            layanan.form_url = form_url
            layanan.save(update_fields=["form_url"])


class Migration(migrations.Migration):
    dependencies = [("content", "0004_profil_kontak_prm")]

    operations = [
        migrations.AddField(
            model_name="layanan",
            name="form_url",
            field=models.URLField(blank=True, verbose_name="Tautan formulir"),
        ),
        migrations.RunPython(seed_layanan, migrations.RunPython.noop),
    ]

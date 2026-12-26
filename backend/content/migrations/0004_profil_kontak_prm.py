from django.db import migrations, models


def isi_kontak_prm(apps, schema_editor):
    Profil = apps.get_model("content", "Profil")
    profil = Profil.objects.order_by("pk").first()
    if profil is None:
        Profil.objects.create(
            nama="Pimpinan Ranting Muhammadiyah Jebres Timur",
            nama_singkat="PRM Jebres Timur",
            jenis="PRM",
            alamat="Masjid Syukur, Jl. Ki Hajar Dewantara No.61, Jebres, Kec. Jebres, Kota Surakarta, Jawa Tengah 57126",
            telepon="+6283866255728",
            email="prmjebrestimur@gmail.com",
            instagram="https://www.instagram.com/prm_jebres_timur/",
        )
        return

    profil.alamat = "Masjid Syukur, Jl. Ki Hajar Dewantara No.61, Jebres, Kec. Jebres, Kota Surakarta, Jawa Tengah 57126"
    profil.telepon = "+6283866255728"
    profil.email = "prmjebrestimur@gmail.com"
    profil.instagram = "https://www.instagram.com/prm_jebres_timur/"
    fields = ["alamat", "telepon", "email", "instagram"]
    if not profil.nama:
        profil.nama = "Pimpinan Ranting Muhammadiyah Jebres Timur"
        fields.append("nama")
    if not profil.nama_singkat:
        profil.nama_singkat = "PRM Jebres Timur"
        fields.append("nama_singkat")
    if not profil.jenis:
        profil.jenis = "PRM"
        fields.append("jenis")
    profil.save(update_fields=fields)


class Migration(migrations.Migration):
    dependencies = [("content", "0003_struktur_sesuai_sk")]

    operations = [
        migrations.AddField(
            model_name="profil",
            name="instagram",
            field=models.URLField(blank=True),
        ),
        migrations.RunPython(isi_kontak_prm, migrations.RunPython.noop),
    ]

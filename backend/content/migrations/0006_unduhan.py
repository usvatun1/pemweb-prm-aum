from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [("content", "0005_layanan_form_url")]

    operations = [
        migrations.CreateModel(
            name="Unduhan",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("nama", models.CharField(max_length=180)),
                ("keterangan", models.CharField(blank=True, max_length=300)),
                ("file", models.FileField(blank=True, upload_to="unduhan/")),
                ("url", models.URLField(blank=True, verbose_name="Tautan berkas")),
                ("urutan", models.PositiveIntegerField(default=0)),
            ],
            options={"verbose_name": "Unduhan", "verbose_name_plural": "Unduhan", "ordering": ["urutan", "nama", "id"]},
        ),
    ]

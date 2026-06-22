# Generated manually (sin acceso a `python manage.py makemigrations` en este entorno).
# Si Django detecta diferencias al levantar el servidor, ejecuta
# `python manage.py makemigrations assessment` para que las regenere/valide.

from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('assessment', '0004_add_instrument_to_question'),
    ]

    operations = [
        migrations.AddField(
            model_name='userassessment',
            name='category_scores',
            field=models.JSONField(blank=True, default=dict),
        ),
        migrations.AddField(
            model_name='userassessment',
            name='weak_categories',
            field=models.JSONField(blank=True, default=list),
        ),
        migrations.AddField(
            model_name='userassessment',
            name='strong_categories',
            field=models.JSONField(blank=True, default=list),
        ),
    ]

"""
Detecta canciones de Karaoke duplicadas por captura manual en el admin
(p. ej. "Estrellita ¿Dónde Estás?" vs "Estrellita donde estas", o
"Feliz Cumpleaños" vs "Feliz Cumpleanos" sin tilde) y desactiva las
copias de más, dejando la versión con más contenido (más líneas de letra).

No borra nada de la base de datos — solo pone is_active=False en las
copias sobrantes, así se puede revertir desde el admin si hace falta.

Uso:
    python manage.py dedupe_karaoke_songs            # dry-run
    python manage.py dedupe_karaoke_songs --apply     # aplica los cambios
"""
import re
import unicodedata
from collections import defaultdict

from django.core.management.base import BaseCommand
from apps.lessons.models import KaraokeSong


def normalize_title(title: str) -> str:
    """Quita tildes, signos de puntuación y pasa a minúsculas para comparar
    canciones que son "la misma" aunque estén escritas distinto."""
    nfkd = unicodedata.normalize("NFKD", title)
    no_accents = "".join(c for c in nfkd if not unicodedata.combining(c))
    no_punct = re.sub(r"[^\w\s]", "", no_accents)
    return re.sub(r"\s+", " ", no_punct).strip().lower()


class Command(BaseCommand):
    help = "Detecta y desactiva canciones de Karaoke duplicadas (mismo título normalizado)."

    def add_arguments(self, parser):
        parser.add_argument("--apply", action="store_true", help="Aplica los cambios (por defecto solo muestra qué haría).")

    def handle(self, *args, **options):
        apply_changes = options["apply"]
        groups: dict = defaultdict(list)
        for song in KaraokeSong.objects.filter(is_active=True):
            groups[normalize_title(song.title)].append(song)

        duplicates_found = 0
        for key, songs in groups.items():
            if len(songs) < 2:
                continue
            duplicates_found += 1
            # Se queda la que tenga más líneas de letra (más completa);
            # en caso de empate, la más vieja (id menor).
            songs.sort(key=lambda s: (-len(s.lines or []), s.id))
            keeper, extras = songs[0], songs[1:]

            self.stdout.write(f"\nGrupo \"{key}\":")
            self.stdout.write(f"  ✓ Se queda: [{keeper.id}] \"{keeper.title}\" ({len(keeper.lines or [])} líneas)")
            for extra in extras:
                self.stdout.write(f"  ✗ Duplicado: [{extra.id}] \"{extra.title}\" ({len(extra.lines or [])} líneas)")
                if apply_changes:
                    extra.is_active = False
                    extra.save(update_fields=["is_active"])

        if duplicates_found == 0:
            self.stdout.write(self.style.SUCCESS("No se encontraron canciones duplicadas."))
        elif apply_changes:
            self.stdout.write(self.style.SUCCESS(f"\n✓ {duplicates_found} grupo(s) de duplicados resueltos."))
        else:
            self.stdout.write(self.style.WARNING(f"\n{duplicates_found} grupo(s) de duplicados encontrados. Ejecuta con --apply para desactivar las copias de más."))

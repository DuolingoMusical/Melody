import os, django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from apps.lessons.models import KaraokeSong

SONGS = [
    {
        'title': 'Feliz Cumpleaños',
        'artist': 'Tradicional',
        'bpm': 100,
        'difficulty': 'Principiante',
        'lines': [
            {'time': 0,  'text': 'Feliz cumpleaños a ti',        'notes': ['Sol','Sol','La','Sol','Do','Si']},
            {'time': 4,  'text': 'Feliz cumpleaños a ti',        'notes': ['Sol','Sol','La','Sol','Re','Do']},
            {'time': 8,  'text': 'Feliz cumpleaños querido amigo','notes': ['Sol','Sol','Sol','Mi','Do','Si','La']},
            {'time': 12, 'text': 'Feliz cumpleaños a ti',        'notes': ['Fa','Fa','Mi','Do','Re','Do']},
        ],
    },
    {
        'title': 'Estrellita ¿Dónde Estás?',
        'artist': 'Tradicional',
        'bpm': 90,
        'difficulty': 'Principiante',
        'lines': [
            {'time': 0,  'text': 'Estrellita, ¿dónde estás?',  'notes': ['Do','Do','Sol','Sol','La','La','Sol']},
            {'time': 5,  'text': 'Me pregunto lo que eres',    'notes': ['Fa','Fa','Mi','Mi','Re','Re','Do']},
            {'time': 10, 'text': 'En el cielo o en el mar',    'notes': ['Sol','Sol','Fa','Fa','Mi','Mi','Re']},
            {'time': 15, 'text': 'Un diamante de verdad',      'notes': ['Sol','Sol','Fa','Fa','Mi','Mi','Re']},
            {'time': 20, 'text': 'Estrellita, ¿dónde estás?',  'notes': ['Do','Do','Sol','Sol','La','La','Sol']},
            {'time': 25, 'text': 'Me pregunto lo que eres',    'notes': ['Fa','Fa','Mi','Mi','Re','Re','Do']},
        ],
    },
    {
        'title': 'Oda a la Alegría',
        'artist': 'Ludwig van Beethoven',
        'bpm': 110,
        'difficulty': 'Intermedio',
        'lines': [
            {'time': 0,  'text': 'Alegría, alegría, alegría',  'notes': ['Mi','Mi','Fa','Sol','Sol','Fa','Mi','Re']},
            {'time': 5,  'text': 'Del Olimpo baja ya',         'notes': ['Do','Do','Re','Mi','Mi','Re','Re']},
            {'time': 10, 'text': 'Hija del Elíseo',            'notes': ['Mi','Mi','Fa','Sol','Sol','Fa','Mi','Re']},
            {'time': 15, 'text': 'Fuego de los dioses',        'notes': ['Do','Do','Re','Mi','Re','Do','Do']},
        ],
    },
    {
        'title': 'Escala de Do Mayor',
        'artist': 'Ejercicio de Canto',
        'bpm': 80,
        'difficulty': 'Principiante',
        'lines': [
            {'time': 0, 'text': 'Subir: Do Re Mi Fa Sol La Si Do', 'notes': ['Do','Re','Mi','Fa','Sol','La','Si','Do']},
            {'time': 8, 'text': 'Bajar: Do Si La Sol Fa Mi Re Do', 'notes': ['Do','Si','La','Sol','Fa','Mi','Re','Do']},
        ],
    },
    {
        'title': 'La Paloma',
        'artist': 'Sebastián Iradier',
        'bpm': 120,
        'difficulty': 'Intermedio',
        'lines': [
            {'time': 0,  'text': 'Cuando salí de La Habana', 'notes': ['Sol','Sol','Sol','Do','Mi','Sol','Sol']},
            {'time': 5,  'text': 'Válgame Dios',             'notes': ['Sol','Fa#','Sol']},
            {'time': 8,  'text': 'Nadie se iba a reír de mí','notes': ['Re','Re','Re','Sol','Si','Re','Do']},
            {'time': 13, 'text': 'Como lloré',               'notes': ['Si','La','Si']},
        ],
    },
    {
        'title': 'Las Mañanitas',
        'artist': 'Tradicional Mexicana',
        'bpm': 95,
        'difficulty': 'Principiante',
        'lines': [
            {'time': 0,  'text': 'Estas son las mañanitas',      'notes': ['Mi','Mi','Mi','Re','Do','Re','Mi','Sol']},
            {'time': 5,  'text': 'Que cantaba el rey David',      'notes': ['Mi','Mi','Re','Do','Re','Mi','Re']},
            {'time': 10, 'text': 'A las muchachas bonitas',       'notes': ['Mi','Mi','Mi','Re','Do','Re','Mi','Sol']},
            {'time': 15, 'text': 'Se las cantamos aquí',         'notes': ['Sol','Sol','Fa','Mi','Re','Do']},
        ],
    },
]

created_count = 0
for song in SONGS:
    title = song['title']
    obj, created = KaraokeSong.objects.get_or_create(title=title, defaults=song)
    if created:
        created_count += 1
        print(f'  ✅ Creada: {title}')
    else:
        # Update lines in case they changed
        obj.lines = song['lines']
        obj.bpm = song['bpm']
        obj.is_active = True
        obj.save()
        print(f'  🔄 Actualizada: {title}')

total = KaraokeSong.objects.filter(is_active=True).count()
print(f'\n🎤 Canciones karaoke en DB: {total}')

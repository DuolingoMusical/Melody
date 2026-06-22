# MelodyPath — Plataforma Inteligente de Aprendizaje Musical con IA

**Proyecto:** Plataforma Inteligente de Aprendizaje Musical Gamificado con Inteligencia Artificial
**Asignatura:** Ingenieria de Software I
**Docente:** Ing. Martinez Canedo Rolando Antonio
**Universidad:** UAGRM — Grupo 3

## Equipo

| Nombre | Rol |
|---|---|
| Melgar Alvis Alan Fabian | Product Owner |
| Angulo Heredia Luis Fernando | Developer |
| Cisneros Laura Moises David | Developer |
| Cortez Siles Claudia Liseth | Developer |
| Guzman Riva Diana | Developer |
| Tapia Molina Claudia Evelin | Developer |

---

## Arquitectura

```
BackendMelody/                    # Django 5.2 + DRF
  melodypath/                     # Configuracion principal
    settings.py                   # Variables de entorno via python-decouple
    urls.py                       # Enrutador API
  apps/
    users/                        # HU-001, HU-002, HU-021 (Auth, perfiles, admin)
    instruments/                  # HU-005, HU-006, HU-023
    lessons/                      # HU-007, HU-013, HU-022 + Karaoke
    exercises/                    # HU-008, HU-009, HU-010
    assessment/                   # HU-003, HU-004, HU-012
    gamification/                 # HU-014, HU-015, HU-020, HU-024
    progress/                     # HU-016, HU-017 + Certificado PDF
    community/                    # HU-018, HU-019, HU-026
    ai_analysis/                  # HU-010, HU-011, HU-028
  tests/                          # 50 tests unitarios (pytest)
  seed_*.py                       # Scripts de datos iniciales

FrontendMelody/                   # Next.js 14 + TypeScript
  app/
    login/page.tsx                # Login, registro, Google OAuth
    dashboard/page.tsx            # Dashboard principal (15+ secciones)
    admin/page.tsx                # Panel de administracion
    reset-password/page.tsx       # Recuperacion de contrasena
  hooks/
    usePitchDetector.ts           # Deteccion de notas (Web Audio API)
    useHandPose.ts                # Vision artificial (MediaPipe Hands)
    useMetronome.ts               # Metronomo
    useSoundFx.ts                 # Efectos de sonido
  components/                     # Componentes reutilizables
  lib/api.ts                      # Cliente API centralizado (Axios + JWT)
```

---

## Stack Tecnologico

### Backend
| Tecnologia | Version | Proposito |
|---|---|---|
| Python | 3.11+ | Lenguaje principal |
| Django | 5.2 | Framework web |
| Django REST Framework | 3.15 | API REST |
| PostgreSQL | 16 | Base de datos |
| SimpleJWT | 5.3 | Autenticacion JWT |
| librosa | 0.10 | Analisis de audio (IA) |
| google-generativeai | 0.7 | Google Gemini (IA) |
| anthropic | 0.40 | Claude AI (IA) |
| reportlab | - | Generacion de PDFs |
| drf-yasg | 1.21 | Documentacion Swagger |

### Frontend
| Tecnologia | Version | Proposito |
|---|---|---|
| Next.js | 14.2 | Framework React |
| React | 18.3 | UI |
| TypeScript | 5.4 | Tipado estatico |
| Recharts | 2.12 | Graficas de progreso |
| @mediapipe/tasks-vision | 0.10 | Deteccion de manos (IA) |
| Web Audio API | Nativa | Deteccion de notas, metronomo |
| Axios | 1.7 | Cliente HTTP |

---

## Instalacion y Arranque Local

### Requisitos previos
- Node.js 20 LTS
- Python 3.11+
- PostgreSQL 16
- Git

### 1. Clonar los repositorios

```powershell
git clone https://github.com/DuolingoMusical/BackendMelody.git
git clone https://github.com/DuolingoMusical/FrontendMelody.git
```

### 2. Backend (Django)

```powershell
cd BackendMelody

# Crear entorno virtual
python -m venv venv
venv\Scripts\activate

# Instalar dependencias
pip install -r requirements.txt

# Configurar variables de entorno
copy .env.example .env
# Editar .env con tus credenciales de PostgreSQL:
#   DB_NAME=BDMelodyPathG
#   DB_USER=postgres
#   DB_PASSWORD=tu_password
#   DB_HOST=localhost
#   DB_PORT=5432

# Crear la base de datos en PostgreSQL (en psql o pgAdmin)
# CREATE DATABASE BDMelodyPathG;

# Ejecutar migraciones
python manage.py migrate

# Cargar datos iniciales
python seed_data.py
python seed_lessons.py
python seed_lessons_content.py
python seed_karaoke.py

# Arrancar servidor
python manage.py runserver
```

Backend disponible en: `http://localhost:8000`
API Docs (Swagger): `http://localhost:8000/api/docs/`

### 3. Frontend (Next.js)

```powershell
cd FrontendMelody

# Instalar dependencias
npm install

# Arrancar servidor
npm run dev
```

Frontend disponible en: `http://localhost:3000`

### 4. Verificar que funciona

1. Abrir `http://localhost:3000/login`
2. Usar cuenta demo: `user@demo.com` / `demo1234`
3. O crear una cuenta nueva

Cuentas de prueba disponibles:

| Cuenta | Email | Contrasena | Rol |
|---|---|---|---|
| Usuario | user@demo.com | demo1234 | user |
| Admin | admin@demo.com | admin1234 | admin |
| Premium | premium@demo.com | demo1234 | premium |

---

## Funcionalidades de IA

| Funcionalidad | Tecnologia | Descripcion |
|---|---|---|
| Deteccion de notas en tiempo real | Web Audio API + librosa | Detecta que nota esta tocando/cantando el usuario via microfono |
| Vision artificial: posicion de manos | MediaPipe Hands | 21 puntos de referencia por mano con reglas por instrumento (piano, guitarra, bateria, canto) |
| Lecciones personalizadas | Claude AI / Gemini / Local | Genera rutas de aprendizaje adaptadas al nivel y debilidades del usuario |
| Evaluacion de melodias | Web Audio API | Compara nota por nota la ejecucion del usuario contra la melodia objetivo |
| Karaoke con scoring | Web Audio API | Letra sincronizada + evaluacion de afinacion en tiempo real |
| Analisis de audio | librosa (Python) | Analiza pitch, ritmo, tempo y precision de archivos de audio |

---

## Historias de Usuario implementadas (28/28)

| ID | Modulo | Descripcion |
|---|---|---|
| HU-001 | Auth | Registro de usuario |
| HU-002 | Auth | Login seguro + recuperacion de contrasena + Google OAuth |
| HU-003 | Assessment | Evaluacion diagnostica inicial |
| HU-004 | Assessment | Clasificacion automatica de nivel por IA |
| HU-005 | Instruments | Seleccion de instrumento principal |
| HU-006 | Instruments | Cambio/adicion de instrumentos |
| HU-007 | Lessons | Tutoriales interactivos con video y prerrequisitos |
| HU-008 | Exercises | Reconocimiento de notas y ritmo |
| HU-009 | Exercises | Identificacion de notas del instrumento |
| HU-010 | AI | Retroalimentacion inmediata con analisis de audio |
| HU-011 | AI | Analisis de desempeno y recomendaciones personalizadas |
| HU-012 | Assessment | Evaluaciones por modulo con resultados automaticos |
| HU-013 | Gamification | Desbloqueo de niveles con XP progresivo |
| HU-014 | Gamification | Logros e insignias automaticas |
| HU-015 | Gamification | Retos diarios y semanales |
| HU-016 | Progress | Visualizacion de progreso general + calendario + certificado PDF |
| HU-017 | Progress | Recordatorios de practica |
| HU-018 | Community | Compartir logros |
| HU-019 | Community | Comunidades de aprendizaje |
| HU-020 | Gamification | Rankings y competencias semanales |
| HU-021 | Admin | Gestion de usuarios |
| HU-022 | Admin | CRUD de lecciones y canciones karaoke |
| HU-023 | Admin | Gestion de instrumentos y niveles |
| HU-024 | Admin | Administracion de retos y recompensas |
| HU-025 | Admin | Estadisticas de la plataforma |
| HU-026 | Admin | Gestion de comunidades externas |
| HU-027 | Premium | Contenido exclusivo (lecciones avanzadas) |
| HU-028 | Premium | Analisis avanzado de desempeno con IA |

---

## API Endpoints principales

| Metodo | Endpoint | Descripcion |
|---|---|---|
| POST | `/api/auth/register/` | Registro |
| POST | `/api/auth/login/` | Login JWT |
| POST | `/api/auth/google/` | Login con Google OAuth |
| POST | `/api/auth/token/refresh/` | Refresh token |
| GET | `/api/auth/me/` | Perfil actual |
| POST | `/api/auth/password-reset/` | Solicitar recuperacion |
| POST | `/api/auth/password-reset/confirm/` | Confirmar nueva contrasena |
| GET | `/api/instruments/` | Listar instrumentos |
| GET | `/api/lessons/` | Listar lecciones (filtradas por instrumento/nivel) |
| GET | `/api/lessons/karaoke/` | Listar canciones karaoke |
| POST | `/api/lessons/{id}/complete/` | Completar leccion (+XP) |
| GET | `/api/assessment/initial/` | Obtener preguntas de evaluacion |
| POST | `/api/assessment/initial/submit/` | Enviar respuestas |
| GET | `/api/exercises/` | Listar ejercicios |
| POST | `/api/exercises/{id}/submit/` | Enviar respuesta de ejercicio |
| GET | `/api/ai/personalized-lessons/` | Lecciones personalizadas con IA |
| POST | `/api/ai/audio/` | Analisis de audio (librosa) |
| GET | `/api/challenges/` | Retos activos |
| GET | `/api/badges/` | Insignias disponibles |
| GET | `/api/ranking/` | Ranking semanal |
| GET | `/api/progress/stats/` | Estadisticas de progreso |
| GET | `/api/progress/certificate/` | Descargar certificado PDF |
| GET | `/api/community/` | Comunidades |
| POST | `/api/community/{id}/join/` | Unirse a comunidad |
| GET | `/api/admin-panel/stats/` | Estadisticas admin |

Documentacion completa en Swagger: `http://localhost:8000/api/docs/`

---

## Testing

```powershell
cd BackendMelody
pip install pytest pytest-django
pytest -v
```

50 tests unitarios cubriendo: autenticacion, evaluacion inicial, gamificacion, lecciones e IA.

---

## Convencion de ramas Git

```
main             <- Produccion estable
mainfernando     <- Desarrollo principal (Fernando)
feature/*        <- Ramas por funcionalidad
```

---

## Estructura de datos iniciales

| Entidad | Cantidad |
|---|---|
| Instrumentos | 6 (Piano, Guitarra, Bateria, Canto, Violin, Trompeta) |
| Lecciones | 63 (con contenido real, videos YouTube, prerrequisitos) |
| Preguntas de evaluacion | 22 (por categoria e instrumento) |
| Canciones karaoke | 8 (3 niveles de dificultad) |
| Insignias | 10 |
| Retos | 10 (diarios y semanales) |
| Comunidades | 8 |
| Usuarios demo | 3 (user, admin, premium) |

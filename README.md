<h1 align="center">🎵 MelodyPath — Plataforma de Aprendizaje Musical con IA</h1>

<p align="center">
  <img src="https://img.shields.io/badge/Django-REST-092E20?style=for-the-badge&logo=django&logoColor=white"/>
  <img src="https://img.shields.io/badge/Next.js-14-000000?style=for-the-badge&logo=next.js&logoColor=white"/>
  <img src="https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white"/>
  <img src="https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white"/>
  <img src="https://img.shields.io/badge/IA%20/%20LLM-412991?style=for-the-badge&logo=openai&logoColor=white"/>
  <img src="https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white"/>
</p>

<p align="center">
  <strong>MelodyPath</strong> es una plataforma web <strong>gamificada</strong> para aprender música,
  con lecciones interactivas, seguimiento de progreso y un <strong>asistente de IA</strong>.
</p>

---

## 📋 Descripción

Plataforma full-stack que acompaña al estudiante en su aprendizaje musical: lecciones por niveles,
evaluaciones, seguimiento de progreso y elementos de **gamificación** (XP, rachas y logros) para
mantener la motivación. Incluye un **asistente con IA (LLM)** que apoya el aprendizaje, autenticación
con **JWT** e inicio de sesión con **Google**, y un panel de administración.

Proyecto desarrollado **en equipo** (metodología ágil); mi rol: **Developer** (backend y frontend).

## 🏗️ Arquitectura

```
┌────────────────────┐        REST API        ┌────────────────────┐
│   FrontendMelody    │ ─────────────────────▶ │   BackendMelody     │
│  Next.js 14 · React │ ◀───────────────────── │  Django REST + JWT  │
│  TypeScript · Tailwind                         │  Asistente IA (LLM) │
└────────────────────┘                          └─────────┬──────────┘
                                                           │
                                                   ┌───────▼────────┐
                                                   │   PostgreSQL    │
                                                   └────────────────┘
```

Este repositorio es un **monorepo** con dos proyectos:

| Carpeta | Descripción | Stack |
|---|---|---|
| **`BackendMelody/`** | API REST: autenticación JWT + Google OAuth, lecciones, evaluaciones, gamificación y asistente IA. | Django REST Framework · PostgreSQL · SimpleJWT |
| **`FrontendMelody/`** | Aplicación web: login, dashboard de aprendizaje y panel de administración. | Next.js 14 (App Router) · React · TypeScript · Tailwind |

## ✨ Funcionalidades

- 🔐 Registro e inicio de sesión con **JWT** y **Google OAuth**.
- 📚 **Lecciones** por niveles y **evaluaciones** de aprendizaje.
- 🏆 **Gamificación**: experiencia (XP), rachas y logros.
- 📈 **Seguimiento de progreso** del estudiante.
- 🤖 **Asistente de IA (LLM)** de apoyo al aprendizaje.
- 🛠️ **Panel de administración** para gestionar contenido y usuarios.

## 🚀 Puesta en marcha (resumen)

**Backend**
```bash
cd BackendMelody
python -m venv venv && source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env        # configura tus variables (DB, claves, etc.)
python manage.py migrate
python manage.py runserver
```

**Frontend**
```bash
cd FrontendMelody
npm install
npm run dev
```

> ⚙️ Las credenciales y claves se configuran mediante variables de entorno (`.env`); el repositorio
> solo incluye plantillas `.env.example`.

---

<p align="center"><i>Proyecto académico — Ingeniería de Software, UAGRM.</i></p>

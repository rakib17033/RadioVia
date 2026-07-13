# 404: Project Not Found — Backend

Django REST API for the 2-in-1 Task Management + Image Annotation app.

---

## Villains Faced (and Defeated)

### 1. The Python Path Boss
The machine had no system Python installed — the usual `python` command redirected to the Microsoft Store. The hero uv (an ultra-fast Python package manager) had already downloaded a CPython 3.12.13 interpreter buried deep in AppData. Victory came by pointing directly to that interpreter to bootstrap the venv.

### 2. The Django Version Summoner
Asking pip to `install django` without pinning a version summoned Django 6.0.6 (the latest stable at build time) instead of 4.2 LTS. Django 6.x has a clean, backwards-compatible API so no changes were needed — but the lesson is: **always pin your dependencies in production**.

### 3. The CORS Dragon
The Next.js frontend on port 3000 was blocked from calling the Django API on port 8000 by the browser's CORS policy. `django-cors-headers` with `CORS_ALLOW_ALL_ORIGINS = True` slayed it instantly in development.

### 4. The JWT Token Hydra
JWT authentication required coordinating between `djangorestframework-simplejwt` on the backend and Axios interceptors on the frontend. The 401 → refresh → retry cycle on the frontend meant the user never sees a random logout unless the refresh token itself expires.

---

## Tech Stack

| Layer | Tech |
|-------|------|
| Framework | Django 6.0.6 |
| API | Django REST Framework |
| Auth | Simple JWT (djangorestframework-simplejwt) |
| CORS | django-cors-headers |
| Images | Pillow |
| Database | SQLite (Django ORM) |

---

## Prerequisites

- **Python**: 3.12.13 (tested with CPython via uv)
- **pip**: 26.0+

---

## Setup & Run

```bash
# 1. Clone and navigate
cd backend

# 2. Create virtual environment
python -m venv venv

# 3. Activate (Windows)
.\venv\Scripts\activate
# Activate (macOS/Linux)
source venv/bin/activate

# 4. Install dependencies
pip install django djangorestframework djangorestframework-simplejwt django-cors-headers Pillow

# 5. Run migrations
python manage.py migrate

# 6. Create a superuser (optional, for admin panel)
python manage.py createsuperuser

# 7. (Optional) Create demo user via shell
python manage.py shell -c "
from users.models import User
User.objects.create_superuser(email='demo@example.com', password='demo1234')
"

# 8. Start the development server
python manage.py runserver
```

The API is now live at `http://localhost:8000`.

---

## API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register/` | Register with email + password |
| POST | `/api/auth/login/` | Login → returns `access` + `refresh` tokens |
| POST | `/api/auth/refresh/` | Refresh access token |

### Tasks
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks/?date=YYYY-MM-DD` | List tasks for a date |
| POST | `/api/tasks/` | Create task |
| GET/PUT/DELETE | `/api/tasks/{id}/` | Task detail |
| PATCH | `/api/tasks/{id}/status/` | Update status (drag-and-drop) |

### Annotations
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/images/` | List uploaded images |
| POST | `/api/images/` | Upload image (multipart/form-data) |
| DELETE | `/api/images/{id}/` | Delete image + file |
| GET | `/api/images/{id}/annotations/` | Get polygon annotations |
| PUT | `/api/images/{id}/annotations/` | Save polygon annotations |

---

## Demo Credentials
- **Email**: `demo@example.com`
- **Password**: `demo1234`

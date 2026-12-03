# NetPulse Django

An independent Django implementation of the NetPulse device-monitoring scenario. It uses Django's Model-Template-View flow, Django ORM, the default SQLite database, and Django Admin; it does not connect to any other NetPulse application or database.

## Requirements and setup

Python 3.10+ is recommended. From this folder, create and activate a virtual environment:

**Windows PowerShell**

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

**macOS/Linux**

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

Apply database migrations and run checks:

```bash
python manage.py check
python manage.py makemigrations
python manage.py migrate
python manage.py makemigrations --check --dry-run
python manage.py test devices
```

Start the application at `http://127.0.0.1:8085/`:

```bash
python manage.py runserver 127.0.0.1:8085
```

The dashboard is `/`, inventory is `/devices/`, and Django Admin is `/admin/`. Create an administrator interactively with `python manage.py createsuperuser`; do not store credentials in this project.

## Django model and Admin

The `devices` app defines a `Device` model with a unique device ID, name, type, IP address, online/offline status, location, and creation timestamp. Admin provides add, change, delete, search, and type/status filtering. The local SQLite database is `db.sqlite3` and is ignored by Git.

## Dashboard and inventory

The dashboard calculates total, online, offline, and distinct-location counts from the ORM. The inventory supports a GET search across device ID, name, IP address, and location, plus device type and status filters. The Add Device actions link to the built-in Admin creation form.

Request flow: **browser → URL route → view → model/ORM → SQLite → template → browser**. Django resolves each URL to a view; the view queries models, then renders a template with the resulting context.

## Seed data and ORM practice

Create the 15 sample devices without overwriting existing rows:

```bash
python manage.py seed_devices
python manage.py seed_devices
```

The command uses `get_or_create` with the unique device ID. A fresh database gets 15 devices (5 routers, 5 switches, 5 servers), 11 online, 4 offline, and 5 locations. Re-running it creates no duplicates; any existing matching IDs are left unchanged. Dashboard totals include any additional learner-created devices.

Explore the ORM:

```bash
python manage.py shell
```

```python
from devices.models import Device

Device.objects.all()
Device.objects.count()
Device.objects.filter(status="Online")
Device.objects.filter(device_type="Router")
Device.objects.filter(location="Chennai")
Device.objects.filter(device_name__icontains="server")
```

`all()` and `filter()` build querysets; `count()` performs a database count. Django translates queryset operations into SQL and returns model objects for matching rows.

## Verification checklist

- Visit the dashboard and inventory, including with an empty database.
- Sign in at `/admin/` and confirm Devices supports CRUD, search, and filters.
- Try inventory search, type/status filters, clearing filters, and the Add Device link.
- Run the seed command twice and check that the second run inserts zero devices.
- Run `python manage.py check` and `python manage.py test`.
- Capture Admin, dashboard totals, filter results, Add Device, and both seed-command outputs for capstone evidence.

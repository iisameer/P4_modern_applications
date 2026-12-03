from django.core.management.base import BaseCommand

from devices.models import Device


SEED_DEVICES = [
    ("NP-RT-001", "Chennai Core Router", "Router", "10.8.1.1", "Online", "Chennai"),
    ("NP-RT-002", "Bengaluru Edge Router", "Router", "10.8.2.1", "Online", "Bengaluru"),
    ("NP-RT-003", "Hyderabad Branch Router", "Router", "10.8.3.1", "Offline", "Hyderabad"),
    ("NP-RT-004", "Coimbatore WAN Router", "Router", "10.8.4.1", "Online", "Coimbatore"),
    ("NP-RT-005", "Mumbai Gateway Router", "Router", "10.8.5.1", "Online", "Mumbai"),
    ("NP-SW-001", "Chennai Distribution Switch", "Switch", "10.8.1.11", "Online", "Chennai"),
    ("NP-SW-002", "Bengaluru Access Switch", "Switch", "10.8.2.11", "Offline", "Bengaluru"),
    ("NP-SW-003", "Hyderabad Floor Switch", "Switch", "10.8.3.11", "Online", "Hyderabad"),
    ("NP-SW-004", "Coimbatore Core Switch", "Switch", "10.8.4.11", "Online", "Coimbatore"),
    ("NP-SW-005", "Mumbai Access Switch", "Switch", "10.8.5.11", "Online", "Mumbai"),
    ("NP-SV-001", "Chennai Monitoring Server", "Server", "10.8.1.21", "Online", "Chennai"),
    ("NP-SV-002", "Bengaluru Application Server", "Server", "10.8.2.21", "Online", "Bengaluru"),
    ("NP-SV-003", "Hyderabad Backup Server", "Server", "10.8.3.21", "Offline", "Hyderabad"),
    ("NP-SV-004", "Coimbatore DNS Server", "Server", "10.8.4.21", "Online", "Coimbatore"),
    ("NP-SV-005", "Mumbai File Server", "Server", "10.8.5.21", "Offline", "Mumbai"),
]


class Command(BaseCommand):
    help = "Create the NetPulse sample devices without changing existing records."

    def handle(self, *args, **options):
        created_count = 0
        existing_count = 0

        for device_id, name, device_type, ip, status, location in SEED_DEVICES:
            _, created = Device.objects.get_or_create(
                device_id=device_id,
                defaults={
                    "device_name": name,
                    "device_type": device_type,
                    "ip_address": ip,
                    "status": status,
                    "location": location,
                },
            )
            if created:
                created_count += 1
            else:
                existing_count += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Seed complete: {created_count} created, {existing_count} "
                f"already existed; {Device.objects.count()} devices total."
            )
        )

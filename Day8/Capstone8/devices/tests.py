from io import StringIO

from django.contrib import admin
from django.db import IntegrityError, transaction
from django.core.management import call_command
from django.test import TestCase
from django.urls import reverse

from .admin import DeviceAdmin
from .models import Device


def make_device(**overrides):
    values = {
        "device_id": "NP-TEST-001",
        "device_name": "Test Router",
        "device_type": Device.DeviceType.ROUTER,
        "ip_address": "10.20.0.1",
        "status": Device.Status.ONLINE,
        "location": "Chennai",
    }
    values.update(overrides)
    return Device.objects.create(**values)


class DeviceModelTests(TestCase):
    def test_default_status_and_string_representation(self):
        device = Device.objects.create(
            device_id="NP-DEFAULT-001",
            device_name="Default Status Device",
            device_type=Device.DeviceType.SERVER,
            ip_address="10.20.0.2",
            location="Bengaluru",
        )

        self.assertEqual(device.status, Device.Status.ONLINE)
        self.assertEqual(str(device), "NP-DEFAULT-001 - Default Status Device")

    def test_device_id_must_be_unique(self):
        make_device()

        with self.assertRaises(IntegrityError), transaction.atomic():
            make_device(device_name="Duplicate ID")


class DeviceAdminTests(TestCase):
    def test_device_is_registered_with_expected_admin_columns(self):
        self.assertTrue(admin.site.is_registered(Device))
        self.assertEqual(
            DeviceAdmin.list_display,
            ("device_id", "device_name", "device_type", "ip_address", "status", "location"),
        )
        self.assertEqual(DeviceAdmin.search_fields, ("device_id", "device_name", "ip_address"))
        self.assertEqual(DeviceAdmin.list_filter, ("device_type", "status"))


class DashboardTests(TestCase):
    def test_dashboard_uses_database_totals_and_distinct_locations(self):
        make_device(device_id="NP-001", location="Chennai")
        make_device(device_id="NP-002", status=Device.Status.OFFLINE, location="Chennai")
        make_device(device_id="NP-003", location="Mumbai")

        response = self.client.get(reverse("devices:dashboard"))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.context["total_devices"], 3)
        self.assertEqual(response.context["online_devices"], 2)
        self.assertEqual(response.context["offline_devices"], 1)
        self.assertEqual(response.context["location_count"], 2)


class DeviceListTests(TestCase):
    def setUp(self):
        make_device(
            device_id="NP-RT-001",
            device_name="Chennai Core Router",
            ip_address="10.10.1.1",
            location="Chennai",
        )
        make_device(
            device_id="NP-SW-001",
            device_name="Mumbai Floor Switch",
            device_type=Device.DeviceType.SWITCH,
            ip_address="10.10.2.1",
            status=Device.Status.OFFLINE,
            location="Mumbai",
        )

    def test_inventory_lists_all_devices(self):
        response = self.client.get(reverse("devices:device_list"))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.context["devices"]), 2)

    def test_search_matches_device_id_name_ip_and_location(self):
        for query in ("NP-RT-001", "Core Router", "10.10.1.1", "Chennai"):
            with self.subTest(query=query):
                response = self.client.get(reverse("devices:device_list"), {"q": query})
                self.assertEqual(
                    list(response.context["devices"].values_list("device_id", flat=True)),
                    ["NP-RT-001"],
                )

    def test_type_and_status_filters_can_be_combined(self):
        response = self.client.get(
            reverse("devices:device_list"),
            {"device_type": Device.DeviceType.SWITCH, "status": Device.Status.OFFLINE},
        )

        self.assertEqual(
            list(response.context["devices"].values_list("device_id", flat=True)),
            ["NP-SW-001"],
        )

    def test_empty_state_is_shown_when_no_devices_match(self):
        response = self.client.get(reverse("devices:device_list"), {"q": "no matching device"})

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.context["devices"]), 0)
        self.assertContains(response, "No devices match your filters")

    def test_add_device_link_uses_admin_route(self):
        response = self.client.get(reverse("devices:device_list"))

        self.assertContains(response, reverse("admin:devices_device_add"))


class SeedDevicesTests(TestCase):
    def test_seed_is_idempotent_and_preserves_existing_records(self):
        existing = make_device(
            device_id="NP-RT-001",
            device_name="Learner-edited router",
            ip_address="10.99.0.1",
        )
        make_device(
            device_id="NP-OWN-001",
            device_name="Learner-owned device",
            ip_address="10.99.0.2",
        )
        first_output = StringIO()
        second_output = StringIO()

        call_command("seed_devices", stdout=first_output)
        call_command("seed_devices", stdout=second_output)

        self.assertEqual(Device.objects.count(), 16)
        existing.refresh_from_db()
        self.assertEqual(existing.device_name, "Learner-edited router")
        self.assertIn("14 created, 1 already existed; 16 devices total", first_output.getvalue())
        self.assertIn("0 created, 15 already existed; 16 devices total", second_output.getvalue())

    def test_fresh_seed_has_expected_distribution(self):
        call_command("seed_devices", stdout=StringIO())

        self.assertEqual(Device.objects.count(), 15)
        self.assertEqual(Device.objects.filter(status=Device.Status.ONLINE).count(), 11)
        self.assertEqual(Device.objects.filter(status=Device.Status.OFFLINE).count(), 4)
        self.assertEqual(Device.objects.values("location").distinct().count(), 5)
        for device_type in Device.DeviceType.values:
            with self.subTest(device_type=device_type):
                self.assertEqual(
                    Device.objects.filter(device_type=device_type).count(),
                    5,
                )

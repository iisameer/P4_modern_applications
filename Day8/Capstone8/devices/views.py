from django.db.models import Q
from django.shortcuts import render

from .models import Device


def dashboard(request):
    devices = Device.objects.all()
    context = {
        "total_devices": devices.count(),
        "online_devices": devices.filter(status=Device.Status.ONLINE).count(),
        "offline_devices": devices.filter(status=Device.Status.OFFLINE).count(),
        "location_count": devices.values("location").distinct().count(),
        "recent_devices": devices.order_by("-created_at")[:5],
    }
    return render(request, "devices/dashboard.html", context)


def device_list(request):
    devices = Device.objects.all()
    search_query = request.GET.get("q", "").strip()
    selected_type = request.GET.get("device_type", "")
    selected_status = request.GET.get("status", "")

    if search_query:
        devices = devices.filter(
            Q(device_id__icontains=search_query)
            | Q(device_name__icontains=search_query)
            | Q(ip_address__icontains=search_query)
            | Q(location__icontains=search_query)
        )
    if selected_type in Device.DeviceType.values:
        devices = devices.filter(device_type=selected_type)
    if selected_status in Device.Status.values:
        devices = devices.filter(status=selected_status)

    context = {
        "devices": devices,
        "search_query": search_query,
        "selected_type": selected_type,
        "selected_status": selected_status,
        "device_types": Device.DeviceType.choices,
        "statuses": Device.Status.choices,
    }
    return render(request, "devices/device_list.html", context)

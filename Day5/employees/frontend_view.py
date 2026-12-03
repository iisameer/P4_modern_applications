from django.views.static import serve
from django.conf import settings
from pathlib import Path

def frontend_view(request):
    """Serve the frontend HTML file"""
    file_path = Path(settings.BASE_DIR) / 'static' / 'html' / 'index.html'
    return serve(request, 'html/index.html', document_root=settings.BASE_DIR / 'static')

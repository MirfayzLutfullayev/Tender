from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static


urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/',        include('users.urls')),
    path('api/vendors/',     include('vendors.urls')),
    path('api/contracts/',   include('contracts.urls')),
    path('api/procurement/', include('procurement.urls')),
    path('api/ai/',          include('ai_services.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)

from rest_framework.routers import DefaultRouter
from .views import ProcurementRequestViewSet, RequestResponseViewSet, AIAlertViewSet

router = DefaultRouter()
router.register(r'requests',  ProcurementRequestViewSet)
router.register(r'responses', RequestResponseViewSet)
router.register(r'alerts',    AIAlertViewSet)
urlpatterns = router.urls

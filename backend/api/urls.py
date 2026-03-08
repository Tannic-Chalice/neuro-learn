
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import CodeExecutionViewSet, SubmissionViewSet

router = DefaultRouter()
router.register(r'execute', CodeExecutionViewSet, basename='execute')
router.register(r'submissions', SubmissionViewSet, basename='submission')

urlpatterns = [
    path('', include(router.urls)),
]
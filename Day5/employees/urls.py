from django.urls import path
from . import views

urlpatterns = [
    path('employees/', views.employee_list, name='employee-list'),
    path('employees/<int:emp_id>/', views.employee_detail, name='employee-detail'),
]

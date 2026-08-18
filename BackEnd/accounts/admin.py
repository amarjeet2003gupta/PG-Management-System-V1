from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import User

# admin.site.register(User, UserAdmin) - we commented this line then added below line to display "Role" field there - the custom role we created

@admin.register(User)
class CustomUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (
        (
            "PG Information",
            {
                "fields":("role",),
            }
        ),
    )
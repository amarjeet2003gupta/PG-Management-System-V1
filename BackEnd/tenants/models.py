from django.db import models
from accounts.models import User
from rooms.models import Room


class Tenant(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    room = models.ForeignKey(Room, on_delete=models.PROTECT)

    joining_date = models.DateField()
    leaving_date = models.DateField(null=True, blank=True)

    initial_security_deposit = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    security_balance = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        null=True,
        blank=True
    )

    number_of_people = models.PositiveIntegerField(default=1)

    is_active = models.BooleanField(default=True)

    last_rent_deduction_date = models.DateField(
        null=True,
        blank=True
    )

    def save(self, *args, **kwargs):
        if self.security_balance is None:
            self.security_balance = self.initial_security_deposit

        super().save(*args, **kwargs)

    def get_monthly_rent(self):
        if self.number_of_people <= 3:
            return self.room.rent

        extra_people = self.number_of_people - 3
        return self.room.rent + (extra_people * 1000)

    def deduct_monthly_rent(self):
        self.security_balance -= self.get_monthly_rent()
        self.save()

    def add_payment(self, amount):
        self.security_balance += amount
        self.save()

    def __str__(self):
        return f"{self.user.username} - {self.room.room_number}"


class Payment(models.Model):

    PAYMENT_METHOD_CHOICES = [
        ("cash", "Cash"),
        ("upi", "UPI"),
        ("bank", "Bank Transfer"),
    ]

    STATUS_CHOICES = [
        ("pending", "Pending"),
        ("approved", "Approved"),
        ("rejected", "Rejected"),
    ]

    tenant = models.ForeignKey(
        Tenant,
        on_delete=models.CASCADE,
        related_name="payments"
    )

    amount = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    payment_date = models.DateField(
        auto_now_add=True
    )

    payment_method = models.CharField(
        max_length=20,
        choices=PAYMENT_METHOD_CHOICES
    )

    transaction_id = models.CharField(
        max_length=100,
        blank=True,
        null=True
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="pending"
    )

    def __str__(self):
        return f"{self.tenant.user.username} - ₹{self.amount} - {self.status}"


class PaymentSettings(models.Model):

    upi_id = models.CharField(
        max_length=100
    )

    qr_code_url = models.URLField(
        max_length=500
    )
    # qr_code = models.ImageField(
    #     upload_to="payment_qr/"
    # )

    def __str__(self):
        return self.upi_id
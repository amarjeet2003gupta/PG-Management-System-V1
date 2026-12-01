from rest_framework import serializers

from .models import Tenant, Payment, PaymentSettings


class TenantSerializer(serializers.ModelSerializer):
    monthly_rent = serializers.SerializerMethodField()

    room_number = serializers.CharField(
        source="room.room_number",
        read_only=True
    )

    class Meta:
        model = Tenant
        fields = [
            "id",
            "joining_date",
            "leaving_date",
            "initial_security_deposit",
            "security_balance",
            "number_of_people",
            "is_active",
            "user",
            "room",
            "room_number",
            "monthly_rent",
        ]

        read_only_fields = [
            "security_balance",
            "monthly_rent",
            "room_number",
        ]

    def get_monthly_rent(self, obj):
        return obj.get_monthly_rent()


class PaymentSerializer(serializers.ModelSerializer):

    tenant_username = serializers.CharField(
        source="tenant.user.username",
        read_only=True
    )

    room_number = serializers.CharField(
        source="tenant.room.room_number",
        read_only=True
    )

    class Meta:
        model = Payment
        fields = [
            "id",
            "tenant",
            "tenant_username",
            "room_number",
            "amount",
            "payment_date",
            "payment_method",
            "transaction_id",
            "status",
        ]

        read_only_fields = [
            "id",
            "payment_date",
            "status",
        ]


class PaymentSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = PaymentSettings
        fields="__all__"
        # fields = [
        #     "id",
        #     "upi_id",
        #     "qr_code",
        # ]
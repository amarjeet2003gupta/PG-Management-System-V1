from decimal import Decimal
from datetime import date
import calendar

from django.shortcuts import get_object_or_404
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Tenant, Payment, PaymentSettings
from .serializers import (
    TenantSerializer,
    PaymentSerializer,
    PaymentSettingsSerializer,
)


class TenantListAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        if request.user.role == "admin":
            tenants = Tenant.objects.all()
        else:
            tenants = Tenant.objects.filter(user=request.user)

        serializer = TenantSerializer(tenants, many=True)

        return Response(serializer.data)

    def post(self, request):

        if request.user.role != "admin":
            return Response(
                {"error": "Only admin can create a tenant"},
                status=403
            )

        room_id = request.data.get("room")

        if Tenant.objects.filter(
            room_id=room_id,
            is_active=True
        ).exists():
            return Response(
                {"error": "This room is already occupied"},
                status=400
            )

        serializer = TenantSerializer(data=request.data)

        if serializer.is_valid():
            serializer.save()

            return Response(serializer.data, status=201)

        return Response(serializer.errors, status=400)


class TenantDetailAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request, tenant_id):

        tenant = get_object_or_404(Tenant, id=tenant_id)

        if request.user.role != "admin" and tenant.user != request.user:
            return Response(
                {"error": "You are not allowed to access this tenant"},
                status=403
            )

        serializer = TenantSerializer(tenant)

        return Response(serializer.data)

    def put(self, request, tenant_id):

        tenant = get_object_or_404(Tenant, id=tenant_id)

        if request.user.role != "admin":
            return Response(
                {"error": "Only Admin can update Tenant Detail"},
                status=403
            )

        serializer = TenantSerializer(tenant, data=request.data)

        if serializer.is_valid():
            serializer.save()

            return Response(serializer.data)

        return Response(serializer.errors, status=400)


class TenantLeaveAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request, tenant_id):

        tenant = get_object_or_404(Tenant, id=tenant_id)

        if request.user.role != "admin":
            return Response(
                {"error": "Only Admin can mark a tenant as inactive"},
                status=403
            )

        if not tenant.is_active:
            return Response(
                {"error": "This tenant is already inactive"},
                status=400
            )

        tenant.is_active = False
        tenant.leaving_date = date.today()
        tenant.save()

        serializer = TenantSerializer(tenant)

        return Response(serializer.data)


class AllTenantsDeductRentAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request):

        if request.user.role != "admin":
            return Response(
                {"error": "Only Admin can deduct rent"},
                status=403
            )

        today = date.today()

        tenants = Tenant.objects.filter(is_active=True)

        deducted_tenants = []

        for tenant in tenants:

            # First deduction
            if tenant.last_rent_deduction_date is None:

                joining_date = tenant.joining_date

                if today.year > joining_date.year or (
                    today.year == joining_date.year
                    and today.month > joining_date.month
                ):

                    due_day = min(
                        joining_date.day,
                        calendar.monthrange(
                            today.year,
                            today.month
                        )[1]
                    )

                    due_date = date(
                        today.year,
                        today.month,
                        due_day
                    )

                    if today >= due_date:

                        tenant.deduct_monthly_rent()

                        tenant.last_rent_deduction_date = today
                        tenant.save()

                        deducted_tenants.append(tenant.id)

            # Subsequent deductions
            else:

                last_date = tenant.last_rent_deduction_date

                due_day = min(
                    tenant.joining_date.day,
                    calendar.monthrange(
                        today.year,
                        today.month
                    )[1]
                )

                due_date = date(
                    today.year,
                    today.month,
                    due_day
                )

                if today >= due_date and (
                    today.year > last_date.year
                    or today.month > last_date.month
                ):

                    tenant.deduct_monthly_rent()

                    tenant.last_rent_deduction_date = today
                    tenant.save()

                    deducted_tenants.append(tenant.id)

        return Response({
            "message": "Rent check completed",
            "rent_deducted_for": deducted_tenants
        })
            

# class TenantRentAPIView(APIView):

#     permission_classes = [IsAuthenticated]

#     def post(self, request, tenant_id):

#         tenant = get_object_or_404(Tenant, id=tenant_id)

#         if request.user.role != "admin" and tenant.user != request.user:
#             return Response(
#                 {"error": "You are not allowed to access this tenant"},
#                 status=403
#             )

#         tenant.deduct_monthly_rent()

#         serializer = TenantSerializer(tenant)

#         return Response(serializer.data)


class TenantPaymentAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request, tenant_id):

        tenant = get_object_or_404(Tenant, id=tenant_id)

        is_admin = request.user.role == "admin"

        if request.user.role != "admin" and tenant.user != request.user:
            return Response(
                {"error": "You are not allowed to make payment for this tenant"},
                status=403
            )

        amount = request.data.get("amount")
        payment_method = request.data.get("payment_method")
        transaction_id = request.data.get("transaction_id")

        if amount is None:
            return Response(
                {"error": "Payment amount is required"},
                status=400
            )

        try:
            amount = Decimal(str(amount))
        except Exception:
            return Response(
                {"error": "Payment amount must be a valid number"},
                status=400
            )

        if amount <= 0:
            return Response(
                {"error": "Payment amount must be greater than 0"},
                status=400
            )

        if not payment_method:
            return Response(
                {"error": "Payment method is required"},
                status=400
            )

        payment = Payment.objects.create(
            tenant=tenant,
            amount=amount,
            payment_method=payment_method,
            transaction_id=transaction_id,
            status="approved" if is_admin else "pending",
        )

        if is_admin:
            tenant.add_payment(payment.amount)
            message = "Payment recorded and approved successfully."
        else:
            message = "Payment submitted successfully. Waiting for admin approval."

        serializer = PaymentSerializer(payment)

        return Response(
            {
                "message": message,
                "payment": serializer.data
            },
            status=201
        )


class PendingPaymentsAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        if request.user.role != "admin":
            return Response(
                {"error": "Only Admin can view pending payments"},
                status=403
            )

        payments = Payment.objects.filter(
            status="pending"
        ).order_by("-payment_date")

        serializer = PaymentSerializer(
            payments,
            many=True
        )

        return Response(serializer.data)


class PaymentApproveAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request, payment_id):

        if request.user.role != "admin":
            return Response(
                {"error": "Only Admin can approve payments"},
                status=403
            )

        payment = get_object_or_404(Payment, id=payment_id)

        if payment.status != "pending":
            return Response(
                {"error": "This payment has already been processed"},
                status=400
            )

        payment.status = "approved"
        payment.save()

        tenant = payment.tenant

        tenant.add_payment(payment.amount)

        serializer = PaymentSerializer(payment)

        return Response(
            {
                "message": "Payment approved successfully",
                "payment": serializer.data,
                "security_balance": tenant.security_balance,
            }
        )


class PaymentRejectAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def post(self, request, payment_id):

        if request.user.role != "admin":
            return Response(
                {"error": "Only Admin can reject payments"},
                status=403
            )

        payment = get_object_or_404(Payment, id=payment_id)

        if payment.status != "pending":
            return Response(
                {"error": "This payment has already been processed"},
                status=400
            )

        payment.status = "rejected"
        payment.save()

        serializer = PaymentSerializer(payment)

        return Response(
            {
                "message": "Payment rejected",
                "payment": serializer.data,
            }
        )


class PaymentSettingsAPIView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):

        settings = PaymentSettings.objects.first()

        if not settings:
            return Response(
                {"error": "Payment settings are not configured"},
                status=404
            )

        serializer = PaymentSettingsSerializer(settings)

        return Response(serializer.data)
from django.urls import path

from .views import (
    TenantListAPIView,
    TenantDetailAPIView,
    TenantLeaveAPIView,
    # TenantRentAPIView,
    TenantPaymentAPIView,
    AllTenantsDeductRentAPIView,
    PaymentApproveAPIView,
    PaymentRejectAPIView,
    PendingPaymentsAPIView,
    PaymentSettingsAPIView,
)


urlpatterns = [
    path("", TenantListAPIView.as_view(), name="tenant-list"),

    path(
        "<int:tenant_id>/",
        TenantDetailAPIView.as_view(),
        name="tenant-detail"
    ),

    path(
        "<int:tenant_id>/leave/",
        TenantLeaveAPIView.as_view(),
        name="tenant-leave"
    ),

    # path(
    #     "<int:tenant_id>/rent/",
    #     TenantRentAPIView.as_view(),
    #     name="tenant-rent"
    # ),

    path(
        "<int:tenant_id>/payment/",
        TenantPaymentAPIView.as_view(),
        name="tenant-payment"
    ),

    path(
        "deduct-rent/",
        AllTenantsDeductRentAPIView.as_view(),
        name="all-tenants-deduct-rent"
    ),

    path(
        "payments/<int:payment_id>/approve/",
        PaymentApproveAPIView.as_view(),
        name="payment-approve"
    ),

    path(
        "payments/<int:payment_id>/reject/",
        PaymentRejectAPIView.as_view(),
        name="payment-reject"
    ),

    path(
        "payments/pending/",
        PendingPaymentsAPIView.as_view(),
        name="pending-payments"
    ),

    path(
        "payment-settings/",
        PaymentSettingsAPIView.as_view(),
        name="payment-settings"
    ),
]
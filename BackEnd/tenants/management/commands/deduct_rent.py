from datetime import date
import calendar

from django.core.management.base import BaseCommand

from tenants.models import Tenant


class Command(BaseCommand):

    help = "Automatically deduct monthly rent from active tenants"

    def handle(self, *args, **kwargs):

        today = date.today()

        tenants = Tenant.objects.filter(is_active=True)

        for tenant in tenants:

            # First deduction date is one month after joining date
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

                        self.stdout.write(
                            f"Rent deducted for Tenant {tenant.id}"
                        )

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

                    self.stdout.write(
                        f"Rent deducted for Tenant {tenant.id}"
                    )

        self.stdout.write(
            self.style.SUCCESS("Rent check completed.")
        )
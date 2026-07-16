from django.db import models
import uuid


def generate_company_id():
    return f"company-{uuid.uuid4().hex[:12]}"


class ExternalSite(models.Model):
    company_id = models.CharField(
        max_length=64, unique=True, default=generate_company_id,
        help_text="Public identifier used in hosted form URLs, e.g. company-8f1151c6266a",
    )
    name = models.CharField(max_length=200)
    source_website = models.URLField(blank=True, help_text="Originating external website URL stored on each candidate")
    is_active = models.BooleanField(default=True)
    primary_color = models.CharField(max_length=20, default="#4f46e5")
    success_message = models.TextField(blank=True, default="Thank you! Your application has been received.")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "External Site"
        verbose_name_plural = "External Sites"

    def __str__(self):
        return f"{self.name} ({self.company_id})"

    @property
    def apply_url(self):
        return f"/apply/{self.company_id}/"

    @property
    def embed_url(self):
        return f"/embed/{self.company_id}/"

    @property
    def widget_url(self):
        return f"/widget/{self.company_id}.js"

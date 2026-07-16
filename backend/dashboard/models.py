from django.db import models


class CompanySettings(models.Model):
    company_name = models.CharField(max_length=200, default="Acme Corp")
    tagline = models.CharField(max_length=200, blank=True)
    logo = models.ImageField(upload_to="company/", blank=True, null=True)
    hero_banner = models.ImageField(upload_to="company/", blank=True, null=True)
    primary_color = models.CharField(max_length=20, default="#4f46e5")
    secondary_color = models.CharField(max_length=20, default="#0ea5e9")
    accent_color = models.CharField(max_length=20, default="#f59e0b")
    contact_email = models.EmailField(blank=True)
    contact_phone = models.CharField(max_length=30, blank=True)
    address = models.TextField(blank=True)
    social_facebook = models.URLField(blank=True)
    social_twitter = models.URLField(blank=True)
    social_linkedin = models.URLField(blank=True)
    social_instagram = models.URLField(blank=True)
    footer_text = models.TextField(blank=True)
    privacy_policy = models.TextField(blank=True)
    terms_conditions = models.TextField(blank=True)
    about_us = models.TextField(blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Company Settings"
        verbose_name_plural = "Company Settings"

    def __str__(self):
        return self.company_name

    @classmethod
    def get_settings(cls):
        obj, _ = cls.objects.get_or_create(id=1, defaults={"company_name": "Acme Corp"})
        return obj

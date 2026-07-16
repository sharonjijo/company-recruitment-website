from rest_framework import serializers
from dashboard.models import CompanySettings


class CompanySettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = CompanySettings
        fields = (
            "id", "company_name", "tagline", "logo", "hero_banner", "primary_color",
            "secondary_color", "accent_color", "contact_email", "contact_phone",
            "address", "social_facebook", "social_twitter", "social_linkedin",
            "social_instagram", "footer_text", "privacy_policy", "terms_conditions",
            "about_us", "updated_at",
        )
        read_only_fields = ("id", "updated_at")

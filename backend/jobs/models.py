from django.db import models
from django.utils.text import slugify

from departments.models import Department
from accounts.models import User


class EmploymentType(models.TextChoices):
    FULL_TIME = "full_time", "Full Time"
    PART_TIME = "part_time", "Part Time"
    CONTRACT = "contract", "Contract"
    INTERNSHIP = "internship", "Internship"
    TEMPORARY = "temporary", "Temporary"


class ExperienceLevel(models.TextChoices):
    ENTRY = "entry", "Entry Level"
    JUNIOR = "junior", "Junior"
    MID = "mid", "Mid Level"
    SENIOR = "senior", "Senior"
    LEAD = "lead", "Lead / Principal"
    ANY = "any", "Any Experience"


class JobStatus(models.TextChoices):
    DRAFT = "draft", "Draft"
    PUBLISHED = "published", "Published"
    CLOSED = "closed", "Closed"


class Job(models.Model):
    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=230, unique=True, blank=True)
    external_job_id = models.CharField(
        max_length=100, unique=True, null=True, blank=True,
        help_text="Unique job id assigned by external software",
    )
    department = models.ForeignKey(Department, on_delete=models.PROTECT, related_name="jobs")
    location = models.CharField(max_length=150)
    remote = models.BooleanField(default=False, help_text="Remote-friendly role")
    employment_type = models.CharField(max_length=20, choices=EmploymentType.choices, default=EmploymentType.FULL_TIME)
    experience = models.CharField(max_length=20, choices=ExperienceLevel.choices, default=ExperienceLevel.MID)
    salary_min = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    salary_max = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    short_description = models.TextField(blank=True)
    description = models.TextField()
    responsibilities = models.TextField(blank=True, help_text="One per line")
    requirements = models.TextField(blank=True, help_text="One per line")
    benefits = models.TextField(blank=True, help_text="One per line")
    skills_required = models.TextField(blank=True, help_text="Comma separated")
    working_hours = models.CharField(max_length=100, blank=True)
    status = models.CharField(max_length=20, choices=JobStatus.choices, default=JobStatus.DRAFT)
    is_featured = models.BooleanField(default=False)
    views = models.PositiveIntegerField(default=0)
    posted_date = models.DateTimeField(null=True, blank=True)
    deadline = models.DateTimeField(null=True, blank=True)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name="created_jobs")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-is_featured", "-posted_date", "-created_at"]
        verbose_name = "Job"
        verbose_name_plural = "Jobs"

    def save(self, *args, **kwargs):
        if not self.slug:
            base = slugify(self.title)
            slug = base
            i = 1
            while Job.objects.filter(slug=slug).exists():
                slug = f"{base}-{i}"
                i += 1
            self.slug = slug
        if self.status == JobStatus.PUBLISHED and not self.posted_date:
            from django.utils import timezone

            self.posted_date = timezone.now()
        super().save(*args, **kwargs)

    @property
    def is_published(self):
        return self.status == JobStatus.PUBLISHED

    @property
    def salary_display(self):
        if self.salary_min and self.salary_max:
            return f"${self.salary_min:,.0f} - ${self.salary_max:,.0f}"
        if self.salary_min:
            return f"${self.salary_min:,.0f}+"
        return "Negotiable"

    def __str__(self):
        return self.title

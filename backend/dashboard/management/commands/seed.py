from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from departments.models import Department
from jobs.models import Job, JobStatus
from integrations.models import RMSConfig


class Command(BaseCommand):
    help = "Seed demo data: admin user, departments, sample jobs, and an RMS config."

    def handle(self, *args, **options):
        User = get_user_model()

        if not User.objects.filter(username="admin").exists():
            User.objects.create_superuser(
                username="admin",
                email="admin@acme.example",
                password="admin123",
                role="hr_admin",
                first_name="HR",
                last_name="Admin",
            )
            self.stdout.write(self.style.SUCCESS("Created admin user (admin / admin123)"))
        else:
            self.stdout.write("Admin user already exists.")

        departments = [
            ("Engineering", "💻", "Build and scale our products."),
            ("Design", "🎨", "Craft beautiful, usable experiences."),
            ("Product", "🚀", "Define the roadmap and strategy."),
            ("Marketing", "📣", "Tell our story to the world."),
            ("Sales", "🤝", "Grow our customer base."),
            ("People", "🧑‍🤝‍🧑", "Hire and support our team."),
        ]
        dept_objs = {}
        for name, icon, desc in departments:
            d, _ = Department.objects.get_or_create(name=name, defaults={"icon": icon, "description": desc})
            dept_objs[name] = d
        self.stdout.write(self.style.SUCCESS(f"Seeded {len(dept_objs)} departments."))

        sample_jobs = [
            {
                "title": "Senior Backend Engineer",
                "department": "Engineering",
                "location": "Remote",
                "employment_type": "full_time",
                "experience": "senior",
                "salary_min": 120000,
                "salary_max": 160000,
                "short_description": "Design scalable APIs and services powering millions of users.",
                "description": "We're looking for a Senior Backend Engineer to own critical services.\nYou'll work with Python/Django and modern data stores.",
                "responsibilities": "Design and build RESTful APIs\nOwn service reliability and observability\nMentor junior engineers",
                "requirements": "5+ years backend experience\nStrong Python/Django skills\nExperience with PostgreSQL and Redis",
                "benefits": "Competitive salary & equity\nRemote-friendly\nLearning budget",
                "skills_required": "Python, Django, PostgreSQL, Redis, AWS",
                "working_hours": "Flexible, ~40h/week",
                "is_featured": True,
            },
            {
                "title": "Product Designer",
                "department": "Design",
                "location": "New York, USA",
                "employment_type": "full_time",
                "experience": "mid",
                "salary_min": 90000,
                "salary_max": 130000,
                "short_description": "Shape end-to-end product experiences for our users.",
                "description": "Join the design team to create intuitive, delightful interfaces.",
                "responsibilities": "Own product flows and prototypes\nCollaborate with engineering\nRun user research",
                "requirements": "3+ years product design\nStrong portfolio\nFigma proficiency",
                "benefits": "Health insurance\nFlexible PTO\nWellness stipend",
                "skills_required": "Figma, UX, Prototyping, User Research",
                "working_hours": "9am - 6pm",
                "is_featured": True,
            },
            {
                "title": "Frontend Engineer (React)",
                "department": "Engineering",
                "location": "Remote",
                "employment_type": "full_time",
                "experience": "mid",
                "salary_min": 95000,
                "salary_max": 135000,
                "short_description": "Build polished, fast user interfaces with React.",
                "description": "Help us craft a modern careers platform used by thousands of candidates.",
                "responsibilities": "Build reusable React components\nImprove performance and accessibility\nPartner with design",
                "requirements": "3+ years frontend experience\nStrong React skills\nTailwind / TypeScript a plus",
                "benefits": "Remote-friendly\nEquity\nLearning budget",
                "skills_required": "React, JavaScript, Tailwind CSS, Vite",
                "working_hours": "Flexible",
                "is_featured": True,
            },
            {
                "title": "Recruitment Marketing Manager",
                "department": "Marketing",
                "location": "London, UK",
                "employment_type": "full_time",
                "experience": "senior",
                "salary_min": 70000,
                "salary_max": 95000,
                "short_description": "Drive employer branding and candidate pipelines.",
                "description": "Own our employer brand and recruitment marketing strategy.",
                "responsibilities": "Run campaigns across channels\nMeasure funnel performance\nPartner with HR",
                "requirements": "5+ years marketing experience\nEmployer branding know-how\nAnalytics skills",
                "benefits": "Hybrid work\nBonus\nHealth cover",
                "skills_required": "Marketing, Analytics, Employer Branding, Campaigns",
                "working_hours": "10am - 7pm",
                "is_featured": False,
            },
            {
                "title": "Data Scientist",
                "department": "Engineering",
                "location": "Berlin, DE",
                "employment_type": "full_time",
                "experience": "senior",
                "salary_min": 100000,
                "salary_max": 140000,
                "short_description": "Turn data into hiring insights and product features.",
                "description": "Build models that power matching and analytics.",
                "responsibilities": "Develop ML models\nOwn experimentation\nCommunicate insights",
                "requirements": "Strong Python\nML/statistics background\nSQL proficiency",
                "benefits": "Equity\nRemote-friendly\nConference budget",
                "skills_required": "Python, Machine Learning, SQL, Pandas",
                "working_hours": "Flexible",
                "is_featured": False,
            },
        ]

        created = 0
        for j in sample_jobs:
            dept = dept_objs[j.pop("department")]
            if not Job.objects.filter(title=j["title"]).exists():
                Job.objects.create(department=dept, status=JobStatus.PUBLISHED, **j)
                created += 1
        self.stdout.write(self.style.SUCCESS(f"Seeded {created} jobs."))

        if not RMSConfig.objects.exists():
            RMSConfig.objects.create(name="Default RMS", rms_url="", auto_sync=True)
            self.stdout.write(self.style.SUCCESS("Created default RMS config (mock mode)."))
        else:
            self.stdout.write("RMS config already exists.")

        self.stdout.write(self.style.WARNING("Done. Log in at /dashboard/login with admin / admin123"))

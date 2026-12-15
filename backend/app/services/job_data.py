"""
Seed the database with realistic sample job postings.
These are used for job matching in the absence of a live job board.
"""
from typing import List, Dict, Any

SAMPLE_JOBS: List[Dict[str, Any]] = [
    {
        "title": "Senior Backend Developer",
        "company": "FinTech Solutions",
        "location": "Remote",
        "description": (
            "We are looking for a Senior Backend Developer to join our core platform team. "
            "You will design and build high-throughput APIs, work with microservices architecture, "
            "and own the reliability of our payment processing pipeline. "
            "Strong Python, FastAPI, PostgreSQL and Redis skills required. "
            "Experience with Kubernetes and AWS a strong plus."
        ),
        "required_skills": ["Python", "FastAPI", "PostgreSQL", "Redis", "REST APIs", "Docker"],
        "nice_to_have_skills": ["Kubernetes", "AWS", "Celery", "GraphQL"],
        "experience_years": 4,
        "salary_range": "$120k – $160k",
        "job_type": "Full-time",
    },
    {
        "title": "Full Stack Engineer",
        "company": "GrowthLabs",
        "location": "San Francisco, CA (Hybrid)",
        "description": (
            "GrowthLabs is hiring a Full Stack Engineer to accelerate our SaaS product. "
            "You will build React frontends, Node.js or Python backends, and integrate third-party APIs. "
            "You should be comfortable owning features end-to-end and working in a fast-paced startup. "
            "TypeScript, React, Python, and SQL experience required."
        ),
        "required_skills": ["React", "TypeScript", "Python", "SQL", "REST APIs", "Git"],
        "nice_to_have_skills": ["Next.js", "FastAPI", "AWS", "Tailwind CSS"],
        "experience_years": 3,
        "salary_range": "$110k – $145k",
        "job_type": "Full-time",
    },
    {
        "title": "Machine Learning Engineer",
        "company": "DataMind AI",
        "location": "Remote",
        "description": (
            "DataMind AI is seeking an ML Engineer to productionize our recommendation and NLP models. "
            "You will work on the full ML lifecycle: data pipelines, model training, evaluation, and deployment. "
            "Proficiency in Python, PyTorch/TensorFlow, MLflow, and cloud infrastructure required."
        ),
        "required_skills": ["Python", "PyTorch", "Scikit-learn", "SQL", "Docker", "MLflow"],
        "nice_to_have_skills": ["LangChain", "Kubernetes", "Spark", "Airflow"],
        "experience_years": 3,
        "salary_range": "$130k – $175k",
        "job_type": "Full-time",
    },
    {
        "title": "DevOps / Platform Engineer",
        "company": "CloudNative Corp",
        "location": "Austin, TX",
        "description": (
            "We are hiring a Platform Engineer to own our cloud infrastructure and CI/CD pipelines. "
            "You will manage Kubernetes clusters, Terraform scripts, and improve developer experience. "
            "Strong AWS, Terraform, Kubernetes, and GitHub Actions experience needed."
        ),
        "required_skills": ["Kubernetes", "Terraform", "AWS", "Docker", "CI/CD", "GitHub Actions"],
        "nice_to_have_skills": ["Python", "Prometheus", "Grafana", "ArgoCD"],
        "experience_years": 4,
        "salary_range": "$115k – $155k",
        "job_type": "Full-time",
    },
    {
        "title": "Python Backend Developer",
        "company": "Startup Hub",
        "location": "Remote",
        "description": (
            "Startup Hub is looking for a Python Backend Developer to build APIs and integrations "
            "for our marketplace platform. You will use FastAPI, PostgreSQL, and work on data pipelines. "
            "Good understanding of async Python, REST APIs, and SQL required."
        ),
        "required_skills": ["Python", "FastAPI", "PostgreSQL", "REST APIs", "Git"],
        "nice_to_have_skills": ["Docker", "Redis", "AWS"],
        "experience_years": 2,
        "salary_range": "$85k – $115k",
        "job_type": "Full-time",
    },
    {
        "title": "Data Engineer",
        "company": "Analytics Co",
        "location": "New York, NY (Hybrid)",
        "description": (
            "Analytics Co is growing its data team. As a Data Engineer you will build and maintain "
            "ETL pipelines, data warehouses, and ensure data quality. "
            "Strong SQL, Python, and cloud data warehouse experience (Snowflake/BigQuery) required."
        ),
        "required_skills": ["Python", "SQL", "Airflow", "dbt", "Snowflake"],
        "nice_to_have_skills": ["Spark", "Kafka", "Docker", "BigQuery"],
        "experience_years": 3,
        "salary_range": "$105k – $140k",
        "job_type": "Full-time",
    },
]


async def get_sample_jobs() -> List[Dict[str, Any]]:
    return SAMPLE_JOBS

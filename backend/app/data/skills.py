"""
Skill dictionary: every skill CareerOS knows, its category, and other ways
people write it on a resume ("ReactJS", "React.js" -> "React").

Used to (1) find skills in resume text without AI, (2) give every skill one
standard name so matching works, and (3) group skills for the skill radar.
"""
import re
from typing import Iterable

CATEGORIES = ["Languages", "Frontend", "Backend", "Databases", "AI / ML", "Cloud & DevOps", "Tools", "CS Fundamentals"]

# canonical name: (category, [aliases])
# Aliases written in UPPER/Mixed case inside CASE_SENSITIVE are matched exactly,
# so words like "Go" or "Express" don't match ordinary English.
SKILLS: dict[str, tuple[str, list[str]]] = {
    # Languages
    "Python": ("Languages", ["python3"]),
    "JavaScript": ("Languages", ["js", "es6", "javascript"]),
    "TypeScript": ("Languages", ["ts", "typescript"]),
    "Java": ("Languages", []),
    "C++": ("Languages", ["cpp", "c plus plus"]),
    "C": ("Languages", []),
    "C#": ("Languages", ["csharp", "c sharp"]),
    "Go": ("Languages", ["golang"]),
    "Rust": ("Languages", []),
    "Kotlin": ("Languages", []),
    "Swift": ("Languages", []),
    "PHP": ("Languages", []),
    "Ruby": ("Languages", []),
    "R": ("Languages", []),
    "SQL": ("Languages", []),
    "Bash": ("Languages", ["shell scripting", "shell"]),
    "Dart": ("Languages", []),
    # Frontend
    "HTML": ("Frontend", ["html5"]),
    "CSS": ("Frontend", ["css3"]),
    "React": ("Frontend", ["react.js", "reactjs", "react js"]),
    "Next.js": ("Frontend", ["nextjs", "next js"]),
    "Vue.js": ("Frontend", ["vue", "vuejs"]),
    "Angular": ("Frontend", ["angularjs"]),
    "Svelte": ("Frontend", []),
    "Tailwind CSS": ("Frontend", ["tailwind", "tailwindcss"]),
    "Redux": ("Frontend", ["redux toolkit"]),
    "React Native": ("Frontend", []),
    "Flutter": ("Frontend", []),
    "Figma": ("Frontend", []),
    "Responsive Design": ("Frontend", ["responsive web design", "media queries"]),
    # Backend
    "Node.js": ("Backend", ["node", "nodejs", "node js"]),
    "Express.js": ("Backend", ["express", "expressjs", "express js"]),
    "FastAPI": ("Backend", ["fast api"]),
    "Flask": ("Backend", []),
    "Django": ("Backend", ["django rest framework", "drf"]),
    "Spring Boot": ("Backend", ["spring", "springboot"]),
    "REST APIs": ("Backend", ["rest api", "restful", "restful apis", "rest"]),
    "GraphQL": ("Backend", []),
    "Authentication (JWT/OAuth)": ("Backend", ["jwt", "jwt authentication", "oauth", "oauth2", "auth"]),
    "Microservices": ("Backend", ["microservice"]),
    "WebSockets": ("Backend", ["websocket", "socket.io"]),
    "Payment Integration": ("Backend", ["razorpay", "stripe", "online payments"]),
    # Databases
    "PostgreSQL": ("Databases", ["postgres", "postgresql"]),
    "MySQL": ("Databases", []),
    "MongoDB": ("Databases", ["mongo", "mongoose"]),
    "Redis": ("Databases", []),
    "SQLite": ("Databases", []),
    "Neo4j": ("Databases", []),
    "Supabase": ("Databases", []),
    "Firebase": ("Databases", ["firestore"]),
    "DBMS": ("Databases", ["database management systems", "database design"]),
    # AI / ML
    "Machine Learning": ("AI / ML", ["ml"]),
    "Deep Learning": ("AI / ML", ["dl", "neural networks"]),
    "NLP": ("AI / ML", ["natural language processing"]),
    "Computer Vision": ("AI / ML", ["cnn", "opencv", "resnet", "image classification"]),
    "Scikit-learn": ("AI / ML", ["sklearn", "scikit learn", "random forest"]),
    "XGBoost": ("AI / ML", []),
    "PyTorch": ("AI / ML", ["torch"]),
    "TensorFlow": ("AI / ML", ["keras"]),
    "Pandas": ("AI / ML", []),
    "NumPy": ("AI / ML", ["numpy"]),
    "LLMs": ("AI / ML", ["llm", "llm apis", "large language models", "gpt", "gemini", "groq"]),
    "RAG": ("AI / ML", ["retrieval augmented generation", "semantic search", "vector search"]),
    "LangChain": ("AI / ML", ["langgraph"]),
    "Prompt Engineering": ("AI / ML", []),
    "Agentic AI": ("AI / ML", ["ai agents", "multi-agent", "multi agent"]),
    "Data Analysis": ("AI / ML", ["data analytics", "eda"]),
    "Big Data (Spark/Kafka)": ("AI / ML", ["spark", "pyspark", "kafka", "hadoop", "hive"]),
    # Cloud & DevOps
    "AWS": ("Cloud & DevOps", ["amazon web services", "ec2", "s3", "lambda"]),
    "Google Cloud": ("Cloud & DevOps", ["gcp", "google cloud platform"]),
    "Azure": ("Cloud & DevOps", ["microsoft azure"]),
    "Docker": ("Cloud & DevOps", ["containerization", "containers"]),
    "Kubernetes": ("Cloud & DevOps", ["k8s"]),
    "CI/CD": ("Cloud & DevOps", ["github actions", "jenkins", "gitlab ci", "continuous integration"]),
    "Linux": ("Cloud & DevOps", ["ubuntu"]),
    "Terraform": ("Cloud & DevOps", []),
    "Vercel": ("Cloud & DevOps", []),
    "Render": ("Cloud & DevOps", []),
    "Nginx": ("Cloud & DevOps", []),
    # Tools
    "Git": ("Tools", []),
    "GitHub": ("Tools", []),
    "Postman": ("Tools", []),
    "VS Code": ("Tools", ["vscode", "visual studio code"]),
    "Jira": ("Tools", []),
    "Excel": ("Tools", ["ms excel", "microsoft excel", "advanced excel"]),
    "Power BI": ("Tools", ["powerbi"]),
    "Tableau": ("Tools", []),
    "Jest": ("Tools", ["unit testing", "testing"]),
    # CS fundamentals
    "Data Structures & Algorithms": ("CS Fundamentals", ["dsa", "data structures", "algorithms", "data structures and algorithms"]),
    "OOP": ("CS Fundamentals", ["object oriented programming", "object-oriented programming"]),
    "Operating Systems": ("CS Fundamentals", ["os"]),
    "Computer Networks": ("CS Fundamentals", ["networking", "cn"]),
    "System Design": ("CS Fundamentals", ["low level design", "high level design", "lld", "hld"]),
}

# Short or common-English skills: only match exactly as written (case-sensitive)
CASE_SENSITIVE = {
    "Go": ["Go", "Golang"], "R": [" R ", "R,"], "C": ["C,", " C "], "Rust": ["Rust"],
    "Swift": ["Swift"], "Ruby": ["Ruby"], "Express.js": ["Express.js", "ExpressJS", "Express"],
    "Render": ["Render"], "Spring Boot": ["Spring Boot", "SpringBoot"], "Machine Learning": ["ML", "Machine Learning"],
    "Operating Systems": ["Operating Systems", "OS"], "Computer Networks": ["Computer Networks", "CN"],
    "Deep Learning": ["Deep Learning", "DL"], "TypeScript": ["TypeScript", "TS"], "JavaScript": ["JavaScript", "JS", "ES6"],
    "REST APIs": ["REST", "RESTful", "REST API", "REST APIs"], "Bash": ["Bash", "Shell"],
    "Authentication (JWT/OAuth)": ["JWT", "OAuth", "OAuth2", "Auth"], "Node.js": ["Node.js", "NodeJS", "Node"],
    "Docker": ["Docker", "containerised", "containerized"],
}

# Lookup: lowercase alias -> canonical
_ALIAS: dict[str, str] = {}
for _name, (_cat, _aliases) in SKILLS.items():
    _ALIAS[_name.lower()] = _name
    for _a in _aliases:
        _ALIAS[_a.lower()] = _name


def canonical(name: str) -> str:
    """Return the standard name for a skill, or a tidied version if unknown."""
    key = name.strip().lower()
    return _ALIAS.get(key, name.strip())


def category_of(name: str) -> str:
    entry = SKILLS.get(canonical(name))
    return entry[0] if entry else "Tools"


def is_known(name: str) -> bool:
    return canonical(name) in SKILLS


def _pattern(term: str, flags: int) -> re.Pattern:
    # (?<![\w+#.]) / (?![\w+#]) act like word boundaries that also respect C++ / C# / Node.js
    return re.compile(r"(?<![\w+#])" + re.escape(term.strip()) + r"(?![\w+#])", flags)


_PATTERNS: list[tuple[str, re.Pattern]] = []
for _name, (_cat, _aliases) in SKILLS.items():
    if _name in CASE_SENSITIVE:
        for term in CASE_SENSITIVE[_name]:
            _PATTERNS.append((_name, _pattern(term, 0)))
        continue
    for term in [_name, *_aliases]:
        if len(term) <= 2:  # very short aliases (ml, os, ts) are too risky case-insensitively
            continue
        _PATTERNS.append((_name, _pattern(term, re.IGNORECASE)))


def find_skills(text: str) -> list[str]:
    """Find every known skill mentioned in a block of text (no AI needed)."""
    found: list[str] = []
    padded = f" {text} "
    for name, pat in _PATTERNS:
        if name not in found and pat.search(padded):
            found.append(name)
    return found


def normalise_list(names: Iterable[str]) -> list[str]:
    seen: list[str] = []
    for n in names:
        if not n or not str(n).strip():
            continue
        c = canonical(str(n))
        if c.lower() not in {s.lower() for s in seen}:
            seen.append(c)
    return seen

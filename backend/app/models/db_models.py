import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, Text, Float, Integer, JSON, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from pgvector.sqlalchemy import Vector
from app.database import Base


class Resume(Base):
    __tablename__ = "resumes"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    filename = Column(String(255), nullable=False)
    raw_text = Column(Text, nullable=True)
    skills = Column(JSON, default=list)
    experience = Column(JSON, default=list)
    tools = Column(JSON, default=list)
    education = Column(JSON, default=list)
    summary = Column(Text, nullable=True)
    embedding = Column(Vector(1536), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    gap_analyses = relationship("GapAnalysis", back_populates="resume", cascade="all, delete")
    cover_letters = relationship("CoverLetter", back_populates="resume", cascade="all, delete")


class JobPosting(Base):
    __tablename__ = "job_postings"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    title = Column(String(255), nullable=False)
    company = Column(String(255), nullable=False)
    location = Column(String(255), nullable=True)
    description = Column(Text, nullable=False)
    required_skills = Column(JSON, default=list)
    nice_to_have_skills = Column(JSON, default=list)
    experience_years = Column(Integer, nullable=True)
    salary_range = Column(String(100), nullable=True)
    job_type = Column(String(50), default="Full-time")
    embedding = Column(Vector(1536), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    cover_letters = relationship("CoverLetter", back_populates="job", cascade="all, delete")


class GapAnalysis(Base):
    __tablename__ = "gap_analyses"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    resume_id = Column(UUID(as_uuid=True), ForeignKey("resumes.id"), nullable=False)
    target_role = Column(String(255), nullable=False)
    missing_skills = Column(JSON, default=list)
    weak_skills = Column(JSON, default=list)
    recommended_skills = Column(JSON, default=list)
    match_percentage = Column(Float, default=0.0)
    analysis_summary = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    resume = relationship("Resume", back_populates="gap_analyses")


class CoverLetter(Base):
    __tablename__ = "cover_letters"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    resume_id = Column(UUID(as_uuid=True), ForeignKey("resumes.id"), nullable=False)
    job_id = Column(UUID(as_uuid=True), ForeignKey("job_postings.id"), nullable=False)
    content = Column(Text, nullable=False)
    tone = Column(String(50), default="professional")
    created_at = Column(DateTime, default=datetime.utcnow)

    resume = relationship("Resume", back_populates="cover_letters")
    job = relationship("JobPosting", back_populates="cover_letters")

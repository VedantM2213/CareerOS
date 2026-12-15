"""
In-memory store used when PostgreSQL is unavailable (demo / local dev mode).
Stores resume profiles and analysis results in process memory.
"""
import uuid
from datetime import datetime
from typing import Dict, Any, Optional

_resumes: Dict[str, Any] = {}
_gap_analyses: Dict[str, Any] = {}
_cover_letters: Dict[str, Any] = {}


def save_resume(data: Dict[str, Any]) -> str:
    rid = str(uuid.uuid4())
    _resumes[rid] = {**data, "id": rid, "created_at": datetime.utcnow()}
    return rid


def get_resume(resume_id: str) -> Optional[Dict[str, Any]]:
    return _resumes.get(resume_id)


def save_gap_analysis(data: Dict[str, Any]) -> str:
    gid = str(uuid.uuid4())
    _gap_analyses[gid] = {**data, "id": gid, "created_at": datetime.utcnow()}
    return gid


def save_cover_letter(data: Dict[str, Any]) -> str:
    cid = str(uuid.uuid4())
    _cover_letters[cid] = {**data, "id": cid, "created_at": datetime.utcnow()}
    return cid

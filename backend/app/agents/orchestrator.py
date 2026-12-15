"""
Multi-Agent Orchestrator (LangGraph-style workflow)
────────────────────────────────────────────────────
Implements an autonomous pipeline:
  resume_text → ProfileAgent → GapAnalysisAgent → JobMatchingAgent

Agents communicate via a shared state dict that is passed through each node.
"""
import logging
from typing import Any, Dict, List, Optional, TypedDict

from app.agents.profile_agent import ProfileAgent
from app.agents.gap_analysis_agent import GapAnalysisAgent
from app.agents.job_matching_agent import JobMatchingAgent
from app.agents.application_agent import ApplicationAgent

logger = logging.getLogger(__name__)


# ── Shared Agent State ───────────────────────────────────────────────────────
class AgentState(TypedDict, total=False):
    resume_text: str
    target_role: Optional[str]
    jobs: List[Dict[str, Any]]
    candidate_embedding: List[float]

    # Outputs written by each agent
    profile: Dict[str, Any]
    gap_analysis: Dict[str, Any]
    ranked_jobs: List[Dict[str, Any]]
    cover_letter: str

    # Control
    errors: List[str]
    completed_agents: List[str]


# ── Node functions ───────────────────────────────────────────────────────────
async def run_profile_node(state: AgentState) -> AgentState:
    logger.info("[Orchestrator] ▶ ProfileAgent")
    try:
        agent = ProfileAgent()
        profile = await agent.run(state["resume_text"])
        state["profile"] = profile
        state.setdefault("completed_agents", []).append("ProfileAgent")
    except Exception as exc:
        logger.error("[Orchestrator] ProfileAgent failed: %s", exc)
        state.setdefault("errors", []).append(f"ProfileAgent: {exc}")
    return state


async def run_gap_analysis_node(state: AgentState) -> AgentState:
    if "profile" not in state:
        state.setdefault("errors", []).append("GapAnalysisAgent skipped: no profile")
        return state
    if not state.get("target_role"):
        return state  # Optional – only runs when target_role is set

    logger.info("[Orchestrator] ▶ GapAnalysisAgent")
    try:
        agent = GapAnalysisAgent()
        gap = await agent.run(
            candidate_skills=state["profile"].get("skills", []),
            target_role=state["target_role"],
            experience=state["profile"].get("experience", []),
        )
        state["gap_analysis"] = gap
        state.setdefault("completed_agents", []).append("GapAnalysisAgent")
    except Exception as exc:
        logger.error("[Orchestrator] GapAnalysisAgent failed: %s", exc)
        state.setdefault("errors", []).append(f"GapAnalysisAgent: {exc}")
    return state


async def run_job_matching_node(state: AgentState) -> AgentState:
    if "profile" not in state or not state.get("jobs"):
        state.setdefault("errors", []).append("JobMatchingAgent skipped: missing profile or jobs")
        return state

    logger.info("[Orchestrator] ▶ JobMatchingAgent")
    try:
        agent = JobMatchingAgent()
        ranked = await agent.run(
            candidate_skills=state["profile"].get("skills", []),
            candidate_embedding=state.get("candidate_embedding", []),
            jobs=state["jobs"],
        )
        state["ranked_jobs"] = ranked
        state.setdefault("completed_agents", []).append("JobMatchingAgent")
    except Exception as exc:
        logger.error("[Orchestrator] JobMatchingAgent failed: %s", exc)
        state.setdefault("errors", []).append(f"JobMatchingAgent: {exc}")
    return state


# ── Orchestrator class ───────────────────────────────────────────────────────
class CareerAgentOrchestrator:
    """
    Sequentially executes the agent pipeline, passing shared state between nodes.
    Designed to mirror a LangGraph StateGraph workflow for easy migration.
    """

    PIPELINE = [run_profile_node, run_gap_analysis_node, run_job_matching_node]

    async def run_full_pipeline(
        self,
        resume_text: str,
        jobs: List[Dict[str, Any]],
        target_role: Optional[str] = None,
        candidate_embedding: Optional[List[float]] = None,
    ) -> AgentState:
        state: AgentState = {
            "resume_text": resume_text,
            "target_role": target_role,
            "jobs": jobs,
            "candidate_embedding": candidate_embedding or [],
            "errors": [],
            "completed_agents": [],
        }
        for node_fn in self.PIPELINE:
            state = await node_fn(state)
        logger.info("[Orchestrator] Pipeline complete. Agents run: %s", state.get("completed_agents"))
        return state

    async def generate_cover_letter(
        self,
        profile: Dict[str, Any],
        job: Dict[str, Any],
        tone: str = "professional",
        extra_notes: Optional[str] = None,
    ) -> str:
        agent = ApplicationAgent()
        return await agent.run(
            candidate_skills=profile.get("skills", []),
            candidate_experience=profile.get("experience", []),
            candidate_summary=profile.get("summary"),
            job_title=job.get("title", ""),
            company=job.get("company", ""),
            job_description=job.get("description", ""),
            tone=tone,
            extra_notes=extra_notes,
        )

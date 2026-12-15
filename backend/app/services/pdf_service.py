"""PDF text extraction using pdfplumber (preferred) with PyPDF2 fallback."""
import io
from typing import Optional


async def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Extract raw text from PDF bytes."""
    text = _extract_with_pdfplumber(file_bytes)
    if not text or len(text.strip()) < 50:
        text = _extract_with_pypdf2(file_bytes)
    if not text:
        raise ValueError("Could not extract text from the uploaded PDF.")
    return text.strip()


def _extract_with_pdfplumber(file_bytes: bytes) -> Optional[str]:
    try:
        import pdfplumber
        with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
            pages = []
            for page in pdf.pages:
                t = page.extract_text()
                if t:
                    pages.append(t)
            return "\n\n".join(pages)
    except Exception:
        return None


def _extract_with_pypdf2(file_bytes: bytes) -> Optional[str]:
    try:
        import PyPDF2
        reader = PyPDF2.PdfReader(io.BytesIO(file_bytes))
        pages = [page.extract_text() or "" for page in reader.pages]
        return "\n\n".join(pages)
    except Exception:
        return None

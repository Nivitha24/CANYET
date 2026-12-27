import pymupdf

from fastapi import APIRouter, UploadFile, File, HTTPException


# Create PDF router first
router = APIRouter(
    prefix="/api/pdf",
    tags=["PDF Upload"]
)


# PDF upload and text extraction
@router.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):

    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are allowed."
        )

    try:
        pdf_bytes = await file.read()

        if not pdf_bytes.startswith(b"%PDF-"):
            raise HTTPException(
                status_code=400,
                detail="Invalid PDF file."
            )

        document = pymupdf.open(
            stream=pdf_bytes,
            filetype="pdf"
        )

        pages = []

        for page_number, page in enumerate(document, start=1):
            pages.append({
                "page": page_number,
                "text": page.get_text("text")
            })

        full_text = "\n".join(
            page["text"] for page in pages
        )

        document.close()

        if not full_text.strip():
            raise HTTPException(
                status_code=422,
                detail="No extractable text found in this PDF."
            )

        return {
            "success": True,
            "filename": file.filename,
            "total_pages": len(pages),
            "extracted_text": full_text,
            "pages": pages
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"PDF processing failed: {str(error)}"
        )

    finally:
        await file.close()
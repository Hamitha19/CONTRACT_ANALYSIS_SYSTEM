import os
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from transformers import pipeline
from models import AnalyzeRequest, AnalyzeResponse, ExtractedEntity

app = FastAPI(title="Contract Analysis API")

# Setup CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow frontend to access
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

print("Loading QA model...")
qa_pipeline = pipeline("question-answering", model="distilbert-base-cased-distilled-squad")
print("Model loaded.")

QUESTIONS = {
    "Obligor Name": "Who is the obligor?",
    "Maturity Date": "What is the maturity date?",
    "Governing Law": "What is the governing law?",
    "Lender": "Who is the lender?",
    "Interest Rate": "What is the interest rate?",
    "Effective Date": "What is the effective date?",
    "Notice Period": "What is the notice period?",
    "Confidentiality Term": "How long is the confidentiality term?",
    "Termination Cause": "What causes termination?",
    "Jurisdiction": "What is the jurisdiction?"
}

def analyze_text(text: str) -> AnalyzeResponse:
    entities = []
    # Very simple extraction logic using QA
    for label, question in QUESTIONS.items():
        try:
            result = qa_pipeline(question=question, context=text)
            # Filter low confidence ones optionally, but we return all for demo
            if result['score'] > 0.1:
                entities.append(
                    ExtractedEntity(
                        label=label,
                        value=result['answer'],
                        confidence=round(result['score'], 4)
                    )
                )
        except Exception as e:
            print(f"Error predicting {label}: {e}")
            
    return AnalyzeResponse(entities=entities)

@app.post("/api/analyze/text", response_model=AnalyzeResponse)
async def analyze_text_endpoint(req: AnalyzeRequest):
    if not req.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty.")
    return analyze_text(req.text)

@app.post("/api/analyze/file", response_model=AnalyzeResponse)
async def analyze_file_endpoint(file: UploadFile = File(...)):
    # Simulating OCR or text extraction from file
    # For a real implementation, we'd use PyMuPDF or pytesseract here.
    content = await file.read()
    try:
        text = content.decode("utf-8")
    except UnicodeDecodeError:
        text = str(content) # Fallback if not utf-8 text file and no OCR integrated
    return analyze_text(text)

@app.get("/api/health")
async def health_check():
    return {"status": "ok"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

from typing import Union
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware


from signal_core import signalProcessor
app = FastAPI()
# --- 1. CONFIGURING CORS ---
# This acts as a "security guard" allowing your HTML frontend to talk to this Python backend.
# Without this, your browser will block the request.
origins = [
    "*",  # In production, specify exact domain. For dev, "*" (allow all) is fine.
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# Define the input Model
## Pydantic validates data , If the user sends "freq": "text" ,, this returns an error automatically.

class SignalRequest(BaseModel):
    type: str = "sine"
    amp: float
    freq: float
    duration: float = 1.0 # Bydefault
    mode: str = "series"
    view: str = "two_sided"
    custom_equation: str = ""

processor = signalProcessor(sampling_rate=1000)

# API endpoint to process signal
@app.get("/process_signal")
def read_root():
    return {"meassage": "Signal processing API is running"}

@app.post("/calculate_signal")
async def calculate_signal(request: SignalRequest):
 try:
    params = request.dict() # COnvert the pydantic model into dictionary
    result = processor.process_signal(params)  # call the logic from signal_core.py
    return result
 except Exception as e:
    raise HTTPException(status_code=500, detail=str(e))
    

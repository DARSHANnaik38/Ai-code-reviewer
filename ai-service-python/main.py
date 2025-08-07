import os
import google.generativeai as genai
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from dotenv import load_dotenv

# This line loads the GOOGLE_API_KEY from your .env file
load_dotenv()

# --- Setup ---
# Creates our web server application
app = FastAPI()

# Configures the Gemini AI model with your secret key
try:
    genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))
    model = genai.GenerativeModel('gemini-1.5-flash-latest')
except Exception as e:
    print(f"Error: Could not configure the AI model. Check your API key. Details: {e}")
    model = None

# Defines the structure for the data we expect to receive (a JSON with a "code" key)
class CodeRequest(BaseModel):
    code: str


# --- API Endpoint ---
@app.post("/review-code")
async def review_code_endpoint(request: CodeRequest):
    if not model:
        raise HTTPException(status_code=500, detail="AI model is not configured correctly.")

    # This is the detailed instruction we give to the AI
    prompt = f"""
    As an expert Senior Java Developer and code architect, please provide a detailed, constructive code review for the following Java code snippet.
    Focus on these areas:
    1.  **Potential Bugs:** Identify any logical errors or edge cases that could lead to bugs.
    2.  **Performance:** Suggest optimizations for better performance or lower memory usage.
    3.  **Best Practices & Readability:** Comment on adherence to Java best practices, code style, and readability.
    4.  **Security:** Point out any potential security vulnerabilities.

    Provide your feedback in Markdown format, making it easy to read.

    Here is the code to review:
    ```java
    {request.code}
    ```
    """

    # Send the prompt to the AI and return its response
    try:
        response = model.generate_content(prompt)
        return {"review": response.text}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"An error occurred while communicating with the AI model: {str(e)}")
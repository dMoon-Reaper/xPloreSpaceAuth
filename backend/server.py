from fastapi import FastAPI, APIRouter, HTTPException, File, UploadFile
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
import os
import logging
import json
import io
import base64
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime, timezone
import asyncpg
from contextlib import asynccontextmanager
import hashlib
import secrets
from emergentintegrations.llm.chat import LlmChat, UserMessage
from elevenlabs.client import ElevenLabs

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Global database pool
db_pool = None

# LLM Client
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')

# ElevenLabs Client
ELEVENLABS_API_KEY = os.environ.get('ELEVENLABS_API_KEY', 'sk_test_dummy')
eleven_client = ElevenLabs(api_key=ELEVENLABS_API_KEY)

@asynccontextmanager
async def lifespan(app: FastAPI):
    global db_pool
    # Startup: Create database pool
    database_url = os.environ.get('DATABASE_URL')
    db_pool = await asyncpg.create_pool(
        database_url,
        min_size=2,
        max_size=10,
        command_timeout=60
    )
    
    # Initialize database schema
    await init_database()
    
    yield
    
    # Shutdown: Close database pool
    await db_pool.close()

async def init_database():
    """Initialize database tables and seed data"""
    async with db_pool.acquire() as conn:
        # Create users table
        await conn.execute('''
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                email VARCHAR(255) UNIQUE NOT NULL,
                password_hash VARCHAR(255) NOT NULL,
                current_rank INTEGER DEFAULT 1,
                current_level INTEGER DEFAULT 1,
                total_osp INTEGER DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        # Create questions table
        await conn.execute('''
            CREATE TABLE IF NOT EXISTS questions (
                id SERIAL PRIMARY KEY,
                rank INTEGER NOT NULL,
                level INTEGER NOT NULL,
                question_text TEXT NOT NULL,
                option_a TEXT NOT NULL,
                option_b TEXT NOT NULL,
                option_c TEXT NOT NULL,
                option_d TEXT NOT NULL,
                correct_option CHAR(1) NOT NULL,
                explanation TEXT NOT NULL,
                UNIQUE(rank, level)
            )
        ''')
        
        # Create user_progress table
        await conn.execute('''
            CREATE TABLE IF NOT EXISTS user_progress (
                id SERIAL PRIMARY KEY,
                user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                question_id INTEGER REFERENCES questions(id) ON DELETE CASCADE,
                attempts INTEGER DEFAULT 0,
                is_completed BOOLEAN DEFAULT FALSE,
                osp_earned INTEGER DEFAULT 0,
                time_taken INTEGER DEFAULT 0,
                completed_at TIMESTAMP,
                UNIQUE(user_id, question_id)
            )
        ''')
        
        # Create redemptions table
        await conn.execute('''
            CREATE TABLE IF NOT EXISTS redemptions (
                id SERIAL PRIMARY KEY,
                user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                item_name VARCHAR(255) NOT NULL,
                points_used INTEGER NOT NULL,
                redeemed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        # Create starchat_conversations table
        await conn.execute('''
            CREATE TABLE IF NOT EXISTS starchat_conversations (
                id SERIAL PRIMARY KEY,
                user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                session_id VARCHAR(255) NOT NULL,
                message TEXT NOT NULL,
                role VARCHAR(20) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        # Seed questions if empty
        count = await conn.fetchval('SELECT COUNT(*) FROM questions')
        if count == 0:
            await seed_questions_from_json(conn)

async def seed_questions_from_json(conn):
    """Seed questions from questions.json file"""
    questions_file = Path('/app/questions.json')
    
    if not questions_file.exists():
        logger.warning('questions.json not found, skipping seed')
        return
    
    with open(questions_file, 'r') as f:
        questions_data = json.load(f)
    
    for q in questions_data:
        # Extract options
        options = {opt['id']: opt['text'] for opt in q['options']}
        
        await conn.execute('''
            INSERT INTO questions (rank, level, question_text, option_a, option_b, option_c, option_d, correct_option, explanation)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            ON CONFLICT (rank, level) DO UPDATE
            SET question_text = EXCLUDED.question_text,
                option_a = EXCLUDED.option_a,
                option_b = EXCLUDED.option_b,
                option_c = EXCLUDED.option_c,
                option_d = EXCLUDED.option_d,
                correct_option = EXCLUDED.correct_option,
                explanation = EXCLUDED.explanation
        ''', q['rank'], q['level'], q['questionText'],
            options.get('A', ''), options.get('B', ''), options.get('C', ''), options.get('D', ''),
            q['correctOptionId'], q['explanation'])
    
    logger.info(f'Seeded {len(questions_data)} questions from questions.json')

# Create the main app
app = FastAPI(lifespan=lifespan)

# Add CORS middleware BEFORE adding routes
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Models
class SignUpRequest(BaseModel):
    name: str
    email: str
    password: str

class SignInRequest(BaseModel):
    email: str
    password: str

class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    current_rank: int
    current_level: int
    total_osp: int

class QuestionResponse(BaseModel):
    id: int
    rank: int
    level: int
    question_text: str
    option_a: str
    option_b: str
    option_c: str
    option_d: str

class SubmitAnswerRequest(BaseModel):
    userId: int
    questionId: int
    selectedOption: str
    timeTaken: int

class SubmitAnswerResponse(BaseModel):
    isCorrect: bool
    ospEarned: int
    explanation: str
    nextRank: Optional[int] = None
    nextLevel: Optional[int] = None

class RedeemItemRequest(BaseModel):
    userId: int
    itemName: str
    pointsUsed: int

class StarChatRequest(BaseModel):
    userId: int
    sessionId: str
    message: str

class TranscribeRequest(BaseModel):
    userId: int

def hash_password(password: str) -> str:
    """Hash password with salt"""
    salt = secrets.token_hex(16)
    pwd_hash = hashlib.sha256((password + salt).encode()).hexdigest()
    return f"{salt}${pwd_hash}"

def verify_password(password: str, password_hash: str) -> bool:
    """Verify password against hash"""
    try:
        salt, pwd_hash = password_hash.split('$')
        return hashlib.sha256((password + salt).encode()).hexdigest() == pwd_hash
    except:
        return False

# Routes
@api_router.get("/")
async def root():
    return {"message": "Welcome to xPloreSpace API! 🚀"}

@api_router.post("/auth/signup")
async def signup(request: SignUpRequest):
    async with db_pool.acquire() as conn:
        # Check if user exists
        existing = await conn.fetchrow('SELECT id FROM users WHERE email = $1', request.email)
        if existing:
            raise HTTPException(status_code=400, detail="Email already registered")
        
        # Create user
        password_hash = hash_password(request.password)
        user = await conn.fetchrow('''
            INSERT INTO users (name, email, password_hash, current_rank, current_level, total_osp)
            VALUES ($1, $2, $3, 1, 1, 0)
            RETURNING id, name, email, current_rank, current_level, total_osp
        ''', request.name, request.email, password_hash)
        
        # Email will be sent from frontend using EmailJS
        logger.info(f"User created: {request.email}")
        
        return {"user": dict(user)}

@api_router.post("/auth/signin")
async def signin(request: SignInRequest):
    async with db_pool.acquire() as conn:
        user = await conn.fetchrow('''
            SELECT id, name, email, password_hash, current_rank, current_level, total_osp
            FROM users WHERE email = $1
        ''', request.email)
        
        if not user or not user['password_hash'] or not verify_password(request.password, user['password_hash']):
            raise HTTPException(status_code=401, detail="Invalid email or password")
        
        user_data = dict(user)
        del user_data['password_hash']
        return {"user": user_data}

@api_router.get("/quiz/question")
async def get_question(userId: int, rank: int, level: int):
    async with db_pool.acquire() as conn:
        # Get the question
        question = await conn.fetchrow('''
            SELECT id, rank, level, question_text, option_a, option_b, option_c, option_d
            FROM questions
            WHERE rank = $1 AND level = $2
        ''', rank, level)
        
        if not question:
            raise HTTPException(status_code=404, detail="Question not found")
        
        # Check if user has already completed this question
        progress = await conn.fetchrow('''
            SELECT is_completed, attempts, osp_earned
            FROM user_progress
            WHERE user_id = $1 AND question_id = $2
        ''', userId, question['id'])
        
        return {
            "question": dict(question),
            "progress": dict(progress) if progress else None
        }

@api_router.post("/quiz/submit")
async def submit_answer(request: SubmitAnswerRequest):
    async with db_pool.acquire() as conn:
        # Get the question and correct answer
        question = await conn.fetchrow('''
            SELECT id, correct_option, explanation, rank, level
            FROM questions
            WHERE id = $1
        ''', request.questionId)
        
        if not question:
            raise HTTPException(status_code=404, detail="Question not found")
        
        is_correct = request.selectedOption.upper() == question['correct_option'].strip()
        
        # Get existing progress
        existing_progress = await conn.fetchrow('''
            SELECT attempts, is_completed, osp_earned
            FROM user_progress
            WHERE user_id = $1 AND question_id = $2
        ''', request.userId, request.questionId)
        
        attempts = (existing_progress['attempts'] + 1) if existing_progress else 1
        was_already_completed = existing_progress['is_completed'] if existing_progress else False
        
        # Calculate OSP
        osp_earned = 0
        if is_correct:
            if was_already_completed:
                osp_earned = 0  # Already completed
            elif attempts == 1:
                # First attempt - time-based OSP
                if request.timeTaken < 15:
                    osp_earned = 30
                elif request.timeTaken <= 25:
                    osp_earned = 22
                else:
                    osp_earned = 15
            else:
                # Correct on reattempt
                osp_earned = 10
        
        # Update or insert progress
        if existing_progress:
            await conn.execute('''
                UPDATE user_progress
                SET attempts = $1,
                    is_completed = $2,
                    osp_earned = osp_earned + $3,
                    time_taken = $4,
                    completed_at = CASE WHEN $2 AND NOT $5 THEN CURRENT_TIMESTAMP ELSE completed_at END
                WHERE user_id = $6 AND question_id = $7
            ''', attempts, is_correct or was_already_completed, osp_earned, request.timeTaken,
                was_already_completed, request.userId, request.questionId)
        else:
            await conn.execute('''
                INSERT INTO user_progress (user_id, question_id, attempts, is_completed, osp_earned, time_taken, completed_at)
                VALUES ($1, $2, $3, $4, $5, $6, CASE WHEN $4 THEN CURRENT_TIMESTAMP ELSE NULL END)
            ''', request.userId, request.questionId, attempts, is_correct, osp_earned, request.timeTaken)
        
        # Update user's total OSP
        if osp_earned > 0:
            await conn.execute('''
                UPDATE users
                SET total_osp = total_osp + $1,
                    updated_at = CURRENT_TIMESTAMP
                WHERE id = $2
            ''', osp_earned, request.userId)
        
        # If correct and first time completing, update rank/level
        next_rank = None
        next_level = None
        if is_correct and not was_already_completed:
            new_level = question['level'] + 1 if question['level'] < 5 else 1
            new_rank = question['rank'] if question['level'] < 5 else question['rank'] + 1
            
            await conn.execute('''
                UPDATE users
                SET current_rank = $1,
                    current_level = $2
                WHERE id = $3 AND current_rank = $4 AND current_level = $5
            ''', new_rank, new_level, request.userId, question['rank'], question['level'])
            
            next_rank = new_rank
            next_level = new_level
        
        return {
            "isCorrect": is_correct,
            "ospEarned": osp_earned,
            "explanation": question['explanation'],
            "nextRank": next_rank,
            "nextLevel": next_level
        }

@api_router.get("/leaderboard")
async def get_leaderboard():
    async with db_pool.acquire() as conn:
        users = await conn.fetch('''
            SELECT id, name, total_osp, current_rank, current_level
            FROM users
            ORDER BY total_osp DESC, current_rank DESC, current_level DESC
            LIMIT 50
        ''')
        return {"leaderboard": [dict(u) for u in users]}

@api_router.get("/user/{user_id}")
async def get_user(user_id: int):
    async with db_pool.acquire() as conn:
        user = await conn.fetchrow('''
            SELECT id, name, email, current_rank, current_level, total_osp
            FROM users WHERE id = $1
        ''', user_id)
        
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        return dict(user)

@api_router.post("/heritage/redeem")
async def redeem_item(request: RedeemItemRequest):
    """Redeem heritage item and send confirmation email"""
    async with db_pool.acquire() as conn:
        # Get user info
        user = await conn.fetchrow('''
            SELECT id, name, email, total_osp, current_rank
            FROM users WHERE id = $1
        ''', request.userId)
        
        if not user:
            raise HTTPException(status_code=404, detail="User not found")
        
        # Check if user has enough points
        if user['total_osp'] < request.pointsUsed:
            raise HTTPException(status_code=400, detail="Insufficient OSP points")
        
        # Record redemption
        await conn.execute('''
            INSERT INTO redemptions (user_id, item_name, points_used)
            VALUES ($1, $2, $3)
        ''', request.userId, request.itemName, request.pointsUsed)
        
        # Deduct points from user
        new_osp = user['total_osp'] - request.pointsUsed
        await conn.execute('''
            UPDATE users
            SET total_osp = total_osp - $1,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $2
        ''', request.pointsUsed, request.userId)
        
        # Email will be sent from frontend using EmailJS
        logger.info(f"Item redeemed by user {request.userId}: {request.itemName}")
        
        return {
            "success": True,
            "message": "Item redeemed successfully",
            "remainingOSP": new_osp,
            "userName": user['name'],
            "userEmail": user['email']
        }

@api_router.post("/starchat/chat")
async def starchat_message(request: StarChatRequest):
    """Process StarChat message with Gemini 2.5 Pro"""
    try:
        # Create chat instance with astronomy context
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=request.sessionId,
            system_message="""You are StarChat, an expert AI assistant specializing in Astronomy, Astrophysics, and Space Science. 
            Your role is to educate and inspire curiosity about the cosmos. You can discuss:
            - Celestial bodies (planets, stars, galaxies, black holes, nebulae)
            - Space missions and exploration
            - Astronomical phenomena and observations
            - Astrophysics concepts and theories
            - Space technology and instruments
            - The history of astronomy
            
            Provide accurate, engaging explanations suitable for learners while maintaining scientific rigor.
            Keep responses concise yet informative (2-4 paragraphs). Use analogies when helpful."""
        ).with_model("gemini", "gemini-2.5-pro")
        
        # Save user message to database
        async with db_pool.acquire() as conn:
            await conn.execute('''
                INSERT INTO starchat_conversations (user_id, session_id, message, role)
                VALUES ($1, $2, $3, $4)
            ''', request.userId, request.sessionId, request.message, 'user')
        
        # Send message to LLM
        user_message = UserMessage(text=request.message)
        response = await chat.send_message(user_message)
        
        # Save assistant response to database
        async with db_pool.acquire() as conn:
            await conn.execute('''
                INSERT INTO starchat_conversations (user_id, session_id, message, role)
                VALUES ($1, $2, $3, $4)
            ''', request.userId, request.sessionId, response, 'assistant')
        
        return {
            "success": True,
            "response": response
        }
    except Exception as e:
        logger.error(f"StarChat error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error processing message: {str(e)}")

@api_router.get("/starchat/history/{user_id}/{session_id}")
async def get_starchat_history(user_id: int, session_id: str):
    """Get StarChat conversation history"""
    async with db_pool.acquire() as conn:
        messages = await conn.fetch('''
            SELECT message, role, created_at
            FROM starchat_conversations
            WHERE user_id = $1 AND session_id = $2
            ORDER BY created_at ASC
        ''', user_id, session_id)
        
        return {
            "messages": [dict(m) for m in messages]
        }

@api_router.post("/starchat/transcribe")
async def transcribe_audio(audio_file: UploadFile = File(...)):
    """Transcribe audio to text using ElevenLabs STT"""
    try:
        # Read uploaded audio file
        audio_content = await audio_file.read()
        
        # Transcribe using ElevenLabs Speech-to-Text
        transcription_response = eleven_client.speech_to_text.convert(
            file=io.BytesIO(audio_content),
            model_id="scribe_v1"
        )
        
        # Extract text from response
        transcribed_text = transcription_response.text if hasattr(transcription_response, 'text') else str(transcription_response)
        
        return {
            "success": True,
            "transcription": transcribed_text
        }
    except Exception as e:
        logger.error(f"Transcription error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error transcribing audio: {str(e)}")

@api_router.post("/starchat/tts")
async def text_to_speech(request: dict):
    """Convert text to speech using ElevenLabs TTS"""
    try:
        text = request.get('text', '')
        voice_id = request.get('voice_id', '21m00Tcm4TlvDq8ikWAM')  # Default voice
        
        # Generate audio using ElevenLabs
        audio_generator = eleven_client.text_to_speech.convert(
            text=text,
            voice_id=voice_id,
            model_id="eleven_multilingual_v2"
        )
        
        # Collect audio data
        audio_data = b""
        for chunk in audio_generator:
            audio_data += chunk
        
        # Convert to base64
        audio_b64 = base64.b64encode(audio_data).decode()
        
        return {
            "success": True,
            "audio": f"data:audio/mpeg;base64,{audio_b64}"
        }
    except Exception as e:
        logger.error(f"TTS error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error generating speech: {str(e)}")

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

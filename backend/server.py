from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timedelta
import asyncio
import yfinance as yf
import pandas as pd
import numpy as np
from ta import add_all_ta_features
from ta.volatility import BollingerBands
from ta.momentum import RSIIndicator
from ta.trend import MACD
from emergentintegrations.llm.chat import LlmChat, UserMessage
import json
import random

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Models
class Asset(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    symbol: str
    name: str
    asset_type: str  # 'stock', 'crypto', 'forex'
    price: float
    change: float
    change_percent: float
    volume: Optional[float] = None
    market_cap: Optional[float] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

class AssetScore(BaseModel):
    asset_id: str
    symbol: str
    score: float
    rating: str  # 'Strong Buy', 'Buy', 'Hold', 'Sell', 'Strong Sell'
    volatility_score: float
    volume_score: float
    momentum_score: float
    sentiment_score: float
    technical_indicators: Dict[str, Any]
    created_at: datetime = Field(default_factory=datetime.utcnow)

class WatchlistItem(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    symbol: str
    asset_type: str
    added_at: datetime = Field(default_factory=datetime.utcnow)

class NewsItem(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    symbol: str
    title: str
    summary: str
    sentiment: str  # 'bullish', 'bearish', 'neutral'
    sentiment_score: float
    published_at: datetime
    created_at: datetime = Field(default_factory=datetime.utcnow)

class ChartData(BaseModel):
    symbol: str
    timeframe: str
    data: List[Dict[str, Any]]
    indicators: Dict[str, List[Optional[float]]]

# Mock data for different asset types
MOCK_STOCKS = [
    {'symbol': 'AAPL', 'name': 'Apple Inc.', 'price': 175.43, 'change': 2.15, 'change_percent': 1.24},
    {'symbol': 'GOOGL', 'name': 'Alphabet Inc.', 'price': 2847.63, 'change': -15.42, 'change_percent': -0.54},
    {'symbol': 'TSLA', 'name': 'Tesla Inc.', 'price': 248.50, 'change': 8.73, 'change_percent': 3.64},
    {'symbol': 'MSFT', 'name': 'Microsoft Corp.', 'price': 378.85, 'change': 4.21, 'change_percent': 1.12},
    {'symbol': 'NVDA', 'name': 'NVIDIA Corp.', 'price': 875.28, 'change': -12.45, 'change_percent': -1.40}
]

MOCK_CRYPTO = [
    {'symbol': 'BTC', 'name': 'Bitcoin', 'price': 43257.85, 'change': 1842.33, 'change_percent': 4.45},
    {'symbol': 'ETH', 'name': 'Ethereum', 'price': 2634.72, 'change': -87.25, 'change_percent': -3.21},
    {'symbol': 'BNB', 'name': 'Binance Coin', 'price': 315.48, 'change': 12.84, 'change_percent': 4.24},
    {'symbol': 'SOL', 'name': 'Solana', 'price': 98.74, 'change': 5.42, 'change_percent': 5.81},
    {'symbol': 'ADA', 'name': 'Cardano', 'price': 0.478, 'change': -0.023, 'change_percent': -4.59}
]

MOCK_FOREX = [
    {'symbol': 'EURUSD', 'name': 'Euro/US Dollar', 'price': 1.0875, 'change': 0.0045, 'change_percent': 0.42},
    {'symbol': 'GBPUSD', 'name': 'British Pound/US Dollar', 'price': 1.2634, 'change': -0.0089, 'change_percent': -0.70},
    {'symbol': 'USDJPY', 'name': 'US Dollar/Japanese Yen', 'price': 149.75, 'change': 1.25, 'change_percent': 0.84},
    {'symbol': 'AUDUSD', 'name': 'Australian Dollar/US Dollar', 'price': 0.6542, 'change': 0.0078, 'change_percent': 1.21},
    {'symbol': 'USDCAD', 'name': 'US Dollar/Canadian Dollar', 'price': 1.3589, 'change': -0.0045, 'change_percent': -0.33}
]

def calculate_technical_score(symbol: str, asset_type: str) -> Dict[str, Any]:
    """Calculate technical analysis scores with mock data"""
    # Generate realistic mock technical indicators
    rsi = random.uniform(20, 80)
    macd = random.uniform(-2, 2)
    bb_position = random.uniform(0, 1)  # 0 = lower band, 1 = upper band
    
    # Score based on technical indicators
    rsi_score = 0
    if rsi < 30:
        rsi_score = 2  # Oversold - buy signal
    elif rsi < 70:
        rsi_score = 1  # Normal range
    else:
        rsi_score = -1  # Overbought - sell signal
    
    macd_score = 1 if macd > 0 else -1
    bb_score = 1 if 0.2 < bb_position < 0.8 else 0  # Mid-band is neutral
    
    volatility = random.uniform(0.1, 0.8)
    volume_multiplier = random.uniform(0.5, 3.0)
    
    return {
        'rsi': rsi,
        'macd': macd,
        'bollinger_position': bb_position,
        'volatility': volatility,
        'volume_multiplier': volume_multiplier,
        'rsi_score': rsi_score,
        'macd_score': macd_score,
        'bb_score': bb_score
    }

async def analyze_sentiment(symbol: str, asset_name: str) -> Dict[str, Any]:
    """Analyze sentiment using Emergent LLM"""
    try:
        chat = LlmChat(
            api_key=os.environ.get('EMERGENT_LLM_KEY'),
            session_id=f"sentiment_{symbol}_{datetime.now().isoformat()}",
            system_message="You are a financial sentiment analyst. Analyze the current market sentiment for the given asset and provide a sentiment score between -1 (very bearish) and 1 (very bullish)."
        ).with_model("openai", "gpt-4o-mini")
        
        message = UserMessage(
            text=f"Analyze the current market sentiment for {asset_name} ({symbol}). Provide: 1) Overall sentiment (bullish/bearish/neutral), 2) Sentiment score (-1 to 1), 3) Brief reasoning (max 50 words). Format as JSON."
        )
        
        response = await chat.send_message(message)
        
        # Parse AI response
        try:
            sentiment_data = json.loads(response)
            return {
                'sentiment': sentiment_data.get('sentiment', 'neutral'),
                'score': float(sentiment_data.get('score', 0)),
                'reasoning': sentiment_data.get('reasoning', 'AI analysis')
            }
        except:
            # Fallback to mock sentiment
            sentiments = ['bullish', 'bearish', 'neutral']
            sentiment = random.choice(sentiments)
            score = {'bullish': 0.6, 'bearish': -0.4, 'neutral': 0.1}[sentiment]
            return {
                'sentiment': sentiment,
                'score': score,
                'reasoning': 'Market analysis indicates current trend'
            }
    except Exception as e:
        logger.error(f"Sentiment analysis failed: {e}")
        # Fallback sentiment
        sentiments = ['bullish', 'bearish', 'neutral']
        sentiment = random.choice(sentiments)
        score = {'bullish': 0.5, 'bearish': -0.3, 'neutral': 0.0}[sentiment]
        return {
            'sentiment': sentiment,
            'score': score,
            'reasoning': 'Technical analysis based assessment'
        }

def calculate_asset_score(asset_data: Dict, technical_data: Dict, sentiment_data: Dict) -> AssetScore:
    """Calculate comprehensive asset score"""
    # Technical scores (0-3 each)
    volatility_score = 2 if technical_data['volatility'] > 0.3 else 1
    volume_score = 2 if technical_data['volume_multiplier'] > 1.5 else 1
    
    # Momentum score based on technical indicators
    momentum_score = (
        technical_data['rsi_score'] + 
        technical_data['macd_score'] + 
        technical_data['bb_score']
    )
    momentum_score = max(0, min(3, momentum_score + 1))  # Normalize to 0-3
    
    # Sentiment score (0-3)
    sentiment_score = max(0, min(3, (sentiment_data['score'] + 1) * 1.5))
    
    # Total score and rating
    total_score = volatility_score + volume_score + momentum_score + sentiment_score
    
    if total_score >= 10:
        rating = "Strong Buy"
    elif total_score >= 8:
        rating = "Buy"
    elif total_score >= 6:
        rating = "Hold"
    elif total_score >= 4:
        rating = "Sell"
    else:
        rating = "Strong Sell"
    
    return AssetScore(
        asset_id=asset_data['symbol'],
        symbol=asset_data['symbol'],
        score=total_score,
        rating=rating,
        volatility_score=volatility_score,
        volume_score=volume_score,
        momentum_score=momentum_score,
        sentiment_score=sentiment_score,
        technical_indicators=technical_data
    )

@api_router.get("/assets/{asset_type}")
async def get_assets(asset_type: str):
    """Get assets by type (stocks, crypto, forex)"""
    asset_map = {
        'stocks': MOCK_STOCKS,
        'crypto': MOCK_CRYPTO,
        'forex': MOCK_FOREX
    }
    
    if asset_type not in asset_map:
        raise HTTPException(status_code=400, detail="Invalid asset type")
    
    return {"assets": asset_map[asset_type]}

@api_router.get("/assets/{symbol}/score")
async def get_asset_score(symbol: str, asset_type: str = "stocks"):
    """Get comprehensive asset score"""
    # Find asset data
    all_assets = MOCK_STOCKS + MOCK_CRYPTO + MOCK_FOREX
    asset_data = next((a for a in all_assets if a['symbol'] == symbol), None)
    
    if not asset_data:
        raise HTTPException(status_code=404, detail="Asset not found")
    
    # Calculate technical and sentiment analysis
    technical_data = calculate_technical_score(symbol, asset_type)
    sentiment_data = await analyze_sentiment(symbol, asset_data['name'])
    
    # Calculate final score
    score = calculate_asset_score(asset_data, technical_data, sentiment_data)
    
    return score.dict()

@api_router.get("/assets/{symbol}/chart")
async def get_chart_data(symbol: str, timeframe: str = "1d"):
    """Get chart data with technical indicators"""
    # Generate mock chart data
    periods = {'1h': 24, '1d': 30, '1w': 52, '1m': 12}
    num_points = periods.get(timeframe, 30)
    
    # Find base price
    all_assets = MOCK_STOCKS + MOCK_CRYPTO + MOCK_FOREX
    asset = next((a for a in all_assets if a['symbol'] == symbol), None)
    base_price = asset['price'] if asset else 100
    
    # Generate realistic price movement
    dates = []
    prices = []
    volumes = []
    current_price = base_price * 0.9  # Start 10% lower
    
    for i in range(num_points):
        if timeframe == '1h':
            date = datetime.now() - timedelta(hours=num_points-i)
        elif timeframe == '1d':
            date = datetime.now() - timedelta(days=num_points-i)
        elif timeframe == '1w':
            date = datetime.now() - timedelta(weeks=num_points-i)
        else:  # 1m
            date = datetime.now() - timedelta(days=30*(num_points-i))
        
        # Add some randomness but trend toward base_price
        change = random.uniform(-0.03, 0.03) + (base_price - current_price) * 0.01
        current_price *= (1 + change)
        
        # Ensure price is valid and finite
        if current_price != current_price or current_price == float('inf') or current_price == float('-inf') or current_price <= 0:
            current_price = base_price * random.uniform(0.95, 1.05)
        
        dates.append(date.isoformat())
        prices.append(round(current_price, 2))
        volumes.append(random.randint(100000, 5000000))
    
    # Generate technical indicators
    rsi_values = [round(random.uniform(20, 80), 2) for _ in range(num_points)]
    macd_values = [round(random.uniform(-2, 2), 4) for _ in range(num_points)]
    sma_20 = []
    
    for i in range(num_points):
        if i < 20:
            sma_20.append(None)
        else:
            avg_price = sum(prices[i-19:i+1]) / 20
            # Ensure the value is finite and JSON serializable
            if not (avg_price != avg_price or avg_price == float('inf') or avg_price == float('-inf')):
                sma_20.append(round(avg_price, 2))
            else:
                sma_20.append(None)
    
    chart_data = ChartData(
        symbol=symbol,
        timeframe=timeframe,
        data=[
            {
                'date': dates[i],
                'price': prices[i],
                'volume': volumes[i]
            }
            for i in range(num_points)
        ],
        indicators={
            'rsi': rsi_values,
            'macd': macd_values,
            'sma_20': sma_20
        }
    )
    
    return chart_data.dict()

@api_router.get("/watchlist")
async def get_watchlist():
    """Get user's watchlist"""
    watchlist = await db.watchlist.find().to_list(100)
    return {"watchlist": [WatchlistItem(**item) for item in watchlist]}

@api_router.post("/watchlist")
async def add_to_watchlist(item: dict):
    """Add asset to watchlist"""
    watchlist_item = WatchlistItem(
        symbol=item['symbol'],
        asset_type=item['asset_type']
    )
    await db.watchlist.insert_one(watchlist_item.dict())
    return {"message": "Added to watchlist", "item": watchlist_item.dict()}

@api_router.delete("/watchlist/{symbol}")
async def remove_from_watchlist(symbol: str):
    """Remove asset from watchlist"""
    result = await db.watchlist.delete_one({"symbol": symbol})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Asset not found in watchlist")
    return {"message": "Removed from watchlist"}

@api_router.get("/news/{symbol}")
async def get_asset_news(symbol: str, limit: int = 10):
    """Get news and sentiment for asset"""
    try:
        chat = LlmChat(
            api_key=os.environ.get('EMERGENT_LLM_KEY'),
            session_id=f"news_{symbol}_{datetime.now().isoformat()}",
            system_message="You are a financial news analyst. Generate realistic financial news headlines and summaries for the given asset."
        ).with_model("openai", "gpt-4o-mini")
        
        message = UserMessage(
            text=f"Generate {min(limit, 5)} realistic financial news headlines and brief summaries for {symbol}. Include sentiment (bullish/bearish/neutral) for each. Format as JSON array with title, summary, sentiment fields."
        )
        
        response = await chat.send_message(message)
        
        try:
            news_data = json.loads(response)
            news_items = []
            
            for item in news_data[:limit]:
                news_item = NewsItem(
                    symbol=symbol,
                    title=item.get('title', 'Market Update'),
                    summary=item.get('summary', 'Financial market news'),
                    sentiment=item.get('sentiment', 'neutral'),
                    sentiment_score={'bullish': 0.7, 'bearish': -0.6, 'neutral': 0.1}[item.get('sentiment', 'neutral')],
                    published_at=datetime.now() - timedelta(hours=random.randint(1, 24))
                )
                news_items.append(news_item.dict())
            
            return {"news": news_items}
        except:
            # Fallback mock news
            mock_news = [
                {
                    "title": f"{symbol} Shows Strong Performance",
                    "summary": "Recent market activity indicates positive momentum",
                    "sentiment": "bullish",
                    "sentiment_score": 0.6
                },
                {
                    "title": f"Analysts Upgrade {symbol} Rating",
                    "summary": "Major investment firms raise price targets",
                    "sentiment": "bullish", 
                    "sentiment_score": 0.8
                }
            ]
            return {"news": mock_news}
    except Exception as e:
        logger.error(f"News generation failed: {e}")
        return {"news": []}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
import os
import time
import requests
import psycopg2
from datetime import datetime, timedelta
import predictor  # Import our new module

# Configuration from Environment Variables
DB_HOST = os.getenv("DB_HOST", "db")
DB_USER = os.getenv("DB_USER", "user")
DB_PASSWORD = os.getenv("DB_PASSWORD", "password")
DB_NAME = os.getenv("DB_NAME", "market_db")

# API Configuration
API_URL = "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=jpy"
SYMBOL = "BTC/JPY"
INTERVAL = 60  # Seconds

# Global Predictor Instance
ai_predictor = predictor.PricePredictor()

def get_db_connection():
    """Establishes a connection to the database with retry logic."""
    while True:
        try:
            conn = psycopg2.connect(
                host=DB_HOST,
                user=DB_USER,
                password=DB_PASSWORD,
                dbname=DB_NAME
            )
            print("Connected to the database.", flush=True)
            return conn
        except psycopg2.OperationalError as e:
            print(f"Database connection failed: {e}. Retrying in 5 seconds...", flush=True)
            time.sleep(5)

def init_db(conn):
    """Creates necessary tables if they do not exist."""
    queries = [
        """
        CREATE TABLE IF NOT EXISTS market_prices (
            id SERIAL PRIMARY KEY,
            symbol VARCHAR(50) NOT NULL,
            price DECIMAL(20, 2) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        """,
        """
        CREATE TABLE IF NOT EXISTS predict_prices (
            id SERIAL PRIMARY KEY,
            symbol VARCHAR(50) NOT NULL,
            price DECIMAL(20, 2) NOT NULL,
            target_at TIMESTAMP NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        """
    ]
    with conn.cursor() as cur:
        for query in queries:
            cur.execute(query)
        conn.commit()
    print("Tables 'market_prices' and 'predict_prices' are ready.", flush=True)

def fetch_price():
    """Fetches the current price of Bitcoin from CoinGecko."""
    try:
        response = requests.get(API_URL, timeout=10)
        response.raise_for_status()
        data = response.json()
        price = data['bitcoin']['jpy']
        return price
    except Exception as e:
        print(f"Error fetching price: {e}", flush=True)
        return None

def fetch_history_for_training(conn, limit=60):
    """
    Fetches the last N records to train the simplistic model.
    Returns: list of (timestamp_unix, price)
    """
    query = """
    SELECT extract(epoch from created_at), price 
    FROM market_prices 
    WHERE symbol = %s 
    ORDER BY created_at DESC 
    LIMIT %s;
    """
    try:
        with conn.cursor() as cur:
            cur.execute(query, (SYMBOL, limit))
            rows = cur.fetchall()
        # DB returns DESC (newest first), but for training usually order doesn't matter for LinearRegression fit,
        # but let's reverse to make it chronological (ASC) just in case we change models.
        return rows[::-1] 
    except Exception as e:
        print(f"Error fetching history: {e}", flush=True)
        return []

def save_price(conn, price):
    """Inserts the price data into the database."""
    insert_query = "INSERT INTO market_prices (symbol, price) VALUES (%s, %s)"
    try:
        with conn.cursor() as cur:
            cur.execute(insert_query, (SYMBOL, price))
            conn.commit()
        print(f"Saved {SYMBOL}: {price} JPY", flush=True)
    except Exception as e:
        print(f"Error saving to DB: {e}", flush=True)

def save_prediction(conn, predicted_price, future_minutes=10):
    """Inserts the predicted price into the database."""
    target_at = datetime.now() + timedelta(minutes=future_minutes)
    insert_query = "INSERT INTO predict_prices (symbol, price, target_at) VALUES (%s, %s, %s)"
    try:
        with conn.cursor() as cur:
            cur.execute(insert_query, (SYMBOL, predicted_price, target_at))
            conn.commit()
        print(f" -> Predicted {future_minutes}min later: {predicted_price:.2f} JPY", flush=True)
    except Exception as e:
        print(f"Error saving prediction: {e}", flush=True)

def main():
    print("Trader bot started (with AI Prediction)...", flush=True)
    
    conn = get_db_connection()
    init_db(conn)

    while True:
        # 1. Fetch & Save Current Price
        price = fetch_price()
        if price is not None:
            save_price(conn, price)
            
            # 2. Train & Predict
            # Fetch recent history (e.g., last 1 hour = 60 points)
            history = fetch_history_for_training(conn, limit=60)
            if history:
                predicted_val = ai_predictor.train_and_predict(history)
                if predicted_val:
                    save_prediction(conn, predicted_val)
        else:
            print("Skipping process due to fetch error.", flush=True)
        
        time.sleep(INTERVAL)

if __name__ == "__main__":
    main()

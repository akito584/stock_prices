import os
import time
import requests
import psycopg2
from datetime import datetime

# Configuration from Environment Variables
DB_HOST = os.getenv("DB_HOST", "db")
DB_USER = os.getenv("DB_USER", "user")
DB_PASSWORD = os.getenv("DB_PASSWORD", "password")
DB_NAME = os.getenv("DB_NAME", "market_db")

# API Configuration
API_URL = "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=jpy"
SYMBOL = "BTC/JPY"
INTERVAL = 60  # Seconds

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
    """Creates the market_prices table if it does not exist."""
    create_table_query = """
    CREATE TABLE IF NOT EXISTS market_prices (
        id SERIAL PRIMARY KEY,
        symbol VARCHAR(50) NOT NULL,
        price DECIMAL(20, 2) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    """
    with conn.cursor() as cur:
        cur.execute(create_table_query)
        conn.commit()
    print("Table 'market_prices' is ready.", flush=True)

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
        # If connection is lost, let the main loop handle it (or basic retry could be here)
        # For simplicity, we assume connection is stable or container restart handles critical failure.

def main():
    print("Trader bot started...", flush=True)
    
    conn = get_db_connection()
    init_db(conn)

    while True:
        price = fetch_price()
        if price is not None:
            save_price(conn, price)
        else:
            print("Skipping DB insert due to fetch error.", flush=True)
        
        time.sleep(INTERVAL)

if __name__ == "__main__":
    main()

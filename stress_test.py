import psycopg2
import requests
import time
import random
import os
from datetime import datetime, timedelta

# Config (Auto-detect environment)
# If running inside Docker (DB_HOST env exists), use service names. Else localhost.
DB_HOST = os.getenv("DB_HOST", "localhost")
DB_PORT = "5432"
DB_USER = os.getenv("DB_USER", "user")
DB_PASSWORD = os.getenv("DB_PASSWORD", "password")
DB_NAME = os.getenv("DB_NAME", "market_db")

# Web URL: Inside docker chain 'web', Outside 'localhost'
WEB_HOST = "web" if os.getenv("DB_HOST") else "localhost"
WEB_URL = f"http://{WEB_HOST}:3000/api/prices"

def get_db_connection():
    return psycopg2.connect(
        host=DB_HOST,
        port=DB_PORT,
        user=DB_USER,
        password=DB_PASSWORD,
        dbname=DB_NAME
    )

def generate_bulk_data(days=30):
    """Generates 1 record per minute for N days."""
    print(f"Generating dummy data for {days} days...")
    records = []
    start_time = datetime.now() - timedelta(days=days)
    current_price = 13500000.0 # Base price

    for i in range(days * 24 * 60):
        # Random walk price
        change = random.uniform(-1000, 1000)
        current_price += change
        timestamp = start_time + timedelta(minutes=i)
        
        # (symbol, price, created_at)
        records.append(('BTC/JPY', current_price, timestamp))
    
    return records

def insert_bulk_data(conn, records):
    print(f"Inserting {len(records)} records into DB...")
    start = time.time()
    query = "INSERT INTO market_prices (symbol, price, created_at) VALUES (%s, %s, %s)"
    
    with conn.cursor() as cur:
        # Use execute_values or executemany for speed handled by psycopg2 extras ideally,
        # but standard executemany is fine for this scale (<100k)
        cur.executemany(query, records)
        conn.commit()
    
    duration = time.time() - start
    print(f"Insertion complete. Time: {duration:.2f}s")

def benchmark_api():
    print("\n--- API Response Benchmark ---")
    times = []
    for i in range(10):
        start = time.time()
        try:
            resp = requests.get(WEB_URL)
            if resp.status_code == 200:
                duration = time.time() - start
                times.append(duration)
                print(f"Req {i+1}: {duration:.4f}s (Rows: {len(resp.json()['data'])})")
            else:
                print(f"Req {i+1}: FAILED ({resp.status_code})")
        except Exception as e:
            print(f"Req {i+1}: ERROR {e}")
            
    if times:
        avg = sum(times) / len(times)
        print(f"Average Response Time: {avg:.4f}s")
    else:
        print("Benchmark failed.")

if __name__ == "__main__":
    print("WARNING: This script will add massive dummy data to your local DB.")
    # confirm = input("Type 'yes' to proceed: ")
    confirm = "yes" # Force yes for automated execution
    
    if confirm == "yes":
        try:
            conn = get_db_connection()
            # 1. Bulk Insert
            data = generate_bulk_data(days=30) # 30 days = approx 43,200 records
            insert_bulk_data(conn, data)
            conn.close()
            
            # 2. Benchmark Web
            benchmark_api()
            
        except Exception as e:
            print(f"Error: {e}")
            print("Ensure DB is running and ports are exposed (5432, 3000).")

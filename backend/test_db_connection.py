import os
from sqlalchemy import create_engine, text
from dotenv import load_dotenv

load_dotenv()

# Get the connection string from .env
db_url = os.getenv("DATABASE_URL")

print(f"Testing connection to: {db_url}")

try:
    # Create engine
    engine = create_engine(db_url)
    
    # Connect and run a simple query
    with engine.connect() as conn:
        result = conn.execute(text("SELECT 1"))
        print("\n✅ Connection Successful!")
        
        # List tables to verify permissions
        print("\nExisting Tables:")
        from sqlalchemy import inspect
        inspector = inspect(engine)
        for table in inspector.get_table_names():
            print(f"- {table}")
            
except Exception as e:
    print(f"\n❌ Connection Failed: {e}")
    print("\nTip: Check your username, password, host, port, and database name.")

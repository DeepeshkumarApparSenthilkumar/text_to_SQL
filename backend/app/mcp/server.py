import os
from typing import List, Dict, Any
from sqlalchemy import create_engine, text, inspect
from sqlalchemy.exc import SQLAlchemyError
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Get DB URL from .env, default to internal SQLite if not set
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./data/school.db")

class MCPServer:
    def __init__(self):
        self.engine = create_engine(DATABASE_URL)
        self._init_db_if_sqlite()

    def _init_db_if_sqlite(self):
        """Helper to seed data only if we are using the local demo SQLite DB."""
        if "sqlite" in DATABASE_URL:
            # Ensure directory exists
            if "///" in DATABASE_URL:
                path = DATABASE_URL.split("///")[1]
                os.makedirs(os.path.dirname(path), exist_ok=True)
            
            with self.engine.connect() as conn:
                # Check if students table exists
                if not inspect(self.engine).has_table("students"):
                    print("Initializing demo SQLite database...")
                    conn.execute(text("""
                        CREATE TABLE IF NOT EXISTS students (
                            student_id TEXT PRIMARY KEY,
                            full_name TEXT NOT NULL,
                            email TEXT UNIQUE,
                            department TEXT,
                            gpa REAL
                        );
                        
                    """))
                    
                    # Insert data using parameters to avoid quoting issues
                    students_data = [
                        {'id': 'A20644067', 'name': 'Deepesh Kumar ', 'email': 'dkumar@hawk.iit.edu', 'dept': 'Computer Science', 'gpa': 3.92},
                        {'id': 'A20655123', 'name': 'Sarah Jenkins', 'email': 'sjenk@hawk.iit.edu', 'dept': 'Artificial Intelligence', 'gpa': 3.85},
                        {'id': 'A20644089', 'name': 'Rahul Sharma', 'email': 'rshar@hawk.iit.edu', 'dept': 'Data Science', 'gpa': 3.70},
                        {'id': 'A20633045', 'name': 'Elena Rodriguez', 'email': 'erodr@hawk.iit.edu', 'dept': 'Computer Science', 'gpa': 4.00},
                        {'id': 'A20611099', 'name': 'Kevin Zhang', 'email': 'kzhng@hawk.iit.edu', 'dept': 'Information Technology', 'gpa': 3.45},
                        {'id': 'A20677021', 'name': 'Priya Patel', 'email': 'ppatel@hawk.iit.edu', 'dept': 'Artificial Intelligence', 'gpa': 3.68},
                        {'id': 'A20622033', 'name': "Michael O'Connor", 'email': 'mocon@hawk.iit.edu', 'dept': 'Data Science', 'gpa': 3.55},
                        {'id': 'A20699077', 'name': 'Chloe Dubois', 'email': 'cdubois@hawk.iit.edu', 'dept': 'Computer Science', 'gpa': 3.81},
                        {'id': 'A20644156', 'name': 'Arjun Varma', 'email': 'avarma@hawk.iit.edu', 'dept': 'Artificial Intelligence', 'gpa': 3.95},
                        {'id': 'A20655012', 'name': 'Fatima Al-Sayed', 'email': 'falsay@hawk.iit.edu', 'dept': 'Information Technology', 'gpa': 3.60}
                    ]
                    
                    conn.execute(text("""
                        INSERT INTO students (student_id, full_name, email, department, gpa) 
                        VALUES (:id, :name, :email, :dept, :gpa)
                    """), students_data)
                    
                    conn.commit()

    def get_schema_metadata(self) -> Dict[str, Any]:
        """Tool: Returns the database schema using SQLAlchemy Inspector."""
        inspector = inspect(self.engine)
        tables = {}
        
        for table_name in inspector.get_table_names():
            columns = []
            for col in inspector.get_columns(table_name):
                columns.append({
                    "name": col["name"],
                    "type": str(col["type"]),
                    "pk": col["primary_key"]
                })
            tables[table_name] = columns
            
        return {"tables": tables}

    def execute_read_query(self, sql: str) -> List[Dict[str, Any]]:
        """Tool: Executes a SELECT query."""
        if not sql.strip().upper().startswith("SELECT"):
            raise ValueError("Only SELECT queries allowed in read_query.")
            
        try:
            with self.engine.connect() as conn:
                result = conn.execute(text(sql))
                # Convert rows to dicts
                rows = [dict(row._mapping) for row in result]
                return rows
        except SQLAlchemyError as e:
            return {"error": str(e)}

    def execute_write_query(self, sql: str) -> Dict[str, str]:
        """Tool: Executes INSERT, UPDATE, DELETE queries."""
        forbidden = ["DROP", "TRUNCATE"]
        if any(cmd in sql.upper() for cmd in forbidden):
            raise ValueError(f"Destructive commands {forbidden} are not allowed.")
            
        try:
            with self.engine.connect() as conn:
                result = conn.execute(text(sql))
                conn.commit()
                return {"status": "success", "rows_affected": result.rowcount}
        except SQLAlchemyError as e:
            return {"status": "error", "message": str(e)}

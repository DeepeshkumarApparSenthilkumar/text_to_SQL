import os
import json
from groq import Groq
from typing import Dict, Any
from app.mcp.server import MCPServer
from dotenv import load_dotenv

load_dotenv()

# Groq Configuration - Super fast cloud LLM
GROQ_API_KEY = os.getenv("GROQ_API_KEY")


class GroqLLM:
    """Fast cloud LLM using Groq - ~1-2 second responses!"""
    
    def __init__(self):
        if not GROQ_API_KEY:
            raise ValueError("GROQ_API_KEY not found in .env")
        self.client = Groq(api_key=GROQ_API_KEY)
        self.model = "llama-3.1-8b-instant"  # Fast and capable
        print(f"[Groq] Ready with model: {self.model}")
    
    def generate_sql(self, user_query: str, schema: Dict) -> Dict:
        """Generate SQL query using Groq - blazing fast!"""
        
        # Build compact schema
        compact_schema = []
        tables = schema.get("tables", {})
        for table_name, columns in tables.items():
            cols = ", ".join([f"{c['name']}({c['type']})" for c in columns])
            compact_schema.append(f"{table_name}: {cols}")
        
        prompt = f"""Generate SQL for this database query.

Tables:
{chr(10).join(compact_schema)}

User request: "{user_query}"

Respond with ONLY valid JSON:
{{"thought": "brief reasoning", "sql": "SELECT ..."}}"""

        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": "You are a SQL expert. Return only valid JSON."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.1,
                max_tokens=300,
                response_format={"type": "json_object"}
            )
            
            text = response.choices[0].message.content.strip()
            result = json.loads(text)
            
            return {
                "thought_process": result.get("thought", ""),
                "sql_query": result.get("sql", "")
            }
        except json.JSONDecodeError as e:
            return {"thought_process": f"JSON parse error: {e}", "sql_query": "-- Error"}
        except Exception as e:
            return {"thought_process": f"Error: {str(e)}", "sql_query": "-- Error"}
    
    def summarize_results(self, user_query: str, results: Any) -> str:
        """Generate a natural language summary of query results."""
        if not results:
            return "No results found."
        
        if isinstance(results, dict) and "error" in results:
            return f"Error: {results['error']}"
        
        # For simple queries, generate quick summary without LLM
        if isinstance(results, list):
            count = len(results)
            if count == 0:
                return "No matching records found."
            
            # Use LLM for natural summary
            try:
                response = self.client.chat.completions.create(
                    model=self.model,
                    messages=[
                        {"role": "system", "content": "Summarize data results in 1-2 friendly sentences."},
                        {"role": "user", "content": f"User asked: '{user_query}'\nResults ({count} rows): {json.dumps(results[:5], default=str)}"}
                    ],
                    temperature=0.3,
                    max_tokens=100
                )
                return response.choices[0].message.content.strip()
            except:
                return f"Found {count} result(s)."
        
        return "Query completed."


class TextToSQLAgent:
    """Text-to-SQL Agent powered by Groq - super fast responses!"""
    
    def __init__(self):
        self.mcp = MCPServer()
        self.llm = GroqLLM()
        print("[Agent] Ready with Groq - expect fast responses!")

    def process_request(self, user_query: str) -> Dict[str, Any]:
        """Process natural language query and return results."""
        logs = []
        
        # Get schema
        logs.append({"step": "Discovery", "message": "Loading schema..."})
        schema = self.mcp.get_schema_metadata()
        
        # Generate SQL
        logs.append({"step": "Planning", "message": "Generating SQL..."})
        plan = self.llm.generate_sql(user_query, schema)
        sql_query = plan.get("sql_query", "")
        thought = plan.get("thought_process", "")
        
        # Execute query
        result = None
        error = None
        
        if sql_query and not sql_query.startswith("--"):
            logs.append({"step": "Execution", "message": "Running query..."})
            is_write = sql_query.strip().upper().startswith(("INSERT", "UPDATE", "DELETE"))
            
            try:
                if is_write:
                    result = self.mcp.execute_write_query(sql_query)
                else:
                    result = self.mcp.execute_read_query(sql_query)
                logs.append({"step": "Execution", "message": "Done"})
            except Exception as e:
                error = str(e)
                logs.append({"step": "Execution", "message": f"Error: {error}"})
                result = {"error": error}
        
        # Generate summary
        summary = self.llm.summarize_results(user_query, result)
        
        return {
            "user_query": user_query,
            "sql_query": sql_query,
            "thought_process": thought,
            "results": result,
            "summary": summary,
            "logs": logs,
            "error": error
        }

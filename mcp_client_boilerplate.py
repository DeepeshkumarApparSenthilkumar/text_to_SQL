import requests

class MCPClient:
    """
    Boilerplate for an Agent connecting to the MCP Server over HTTP (if exposed).
    """
    def __init__(self, base_url="http://localhost:8000"):
        self.base_url = base_url

    def get_schema(self):
        # Assuming the server exposes an endpoint for this tool
        # In our internal implementation, we call the class directly, 
        # but this shows the pattern for remote execution.
        response = requests.post(f"{self.base_url}/mcp/tool/get_schema_metadata")
        return response.json()

    def execute_query(self, sql):
        tool_name = "execute_write_query" if "UPDATE" in sql else "execute_read_query"
        response = requests.post(f"{self.base_url}/mcp/tool/{tool_name}", json={"sql": sql})
        return response.json()

# Usage
client = MCPClient()
# schema = client.get_schema()
# print(schema)

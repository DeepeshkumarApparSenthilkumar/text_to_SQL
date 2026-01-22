# Text-to-SQL AI Agent (Stream 2)

This project implements a **Text-to-SQL Agent** using the **Model Context Protocol (MCP)** pattern. It features a 3-layer architecture (Discovery, Planning, Execution) and a premium React UI.

## Architecture

### Backend (`backend/`)
-   **Framework**: FastAPI
-   **Database**: SQLite (School Schema: Students, Courses, Grades)
-   **MCP Server**: `backend/app/mcp/server.py` - Exposes tools (`get_schema`, `read_query`, `write_query`).
-   **Agent**: `backend/app/agent/core.py` - Implements the Reasoning Engine and Self-Correction loop.

### Frontend (`frontend/`)
-   **Framework**: React + Vite
-   **Styling**: Tailwind CSS + Framer Motion
-   **Features**:
    -   Chat Interface
    -   Real-time "Chain of Thought" visualization
    -   SQL Preview
    -   Data Table rendering

## Getting Started

### Prerequisites
-   Python 3.8+
-   Node.js 16+

### 1. Setup Backend
```bash
cd backend
pip install -r requirements.txt
python -m app.main
```
The API will run at `http://localhost:8000`.

### 2. Setup Frontend
```bash
cd frontend
npm install
npm run dev
```
The UI will run at `http://localhost:5173`.

## Usage
1.  Open the UI.
2.  Ask questions like:
    -   "Show me all students"
    -   "What grades did Alice get?"
    -   "Update Bob's email to bob.new@example.com"
3.  Observe the "Reasoning" tab to see the agent's thought process.
4.  Check the "SQL" tab to see the generated query.
5.  View results in the "Data" tab.

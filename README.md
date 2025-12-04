# 🚀 CodeFlux - AI-Powered Web IDE

> A full-stack, production-ready web-based Integrated Development Environment with AI-powered code analysis, multi-language execution, and live preview capabilities.

[![Next.js](https://img.shields.io/badge/Next.js-16.0-black?logo=next.js)](https://nextjs.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-009688?logo=fastapi)](https://fastapi.tiangolo.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Python](https://img.shields.io/badge/Python-3.8+-3776AB?logo=python)](https://www.python.org/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

## 📋 Table of Contents
- [Overview](#-overview)
- [Key Features](#-key-features)
- [Architecture](#-architecture)
- [Tech Stack](#-tech-stack)
- [Installation](#-installation)
- [Usage](#-usage)
- [API Documentation](#-api-documentation)
- [Security](#-security)
- [Screenshots](#-screenshots)
- [Contributing](#-contributing)

## 🎯 Overview

CodeFlux is a modern, browser-based IDE that combines the power of AI with traditional development tools. Built with a microservices architecture, it provides a seamless coding experience with real-time code execution, AI-powered assistance, and live web preview—all in one platform.

### Why CodeFlux?

- **AI-First Development**: Integrated Google Gemini AI for code review, explanation, refactoring, and test generation
- **Multi-Language Support**: Execute JavaScript, Python, C/C++, Java, and Go directly in the browser
- **Real-Time Preview**: Instant HTML/CSS/JS rendering with live updates
- **Production-Ready**: Built with enterprise-grade technologies and security best practices
- **Microservices Architecture**: Scalable, maintainable, and independently deployable services


## ✨ Key Features

### 🤖 AI-Powered Code Intelligence

#### Code Review
- Automated code analysis for bugs, security issues, and best practices
- Line-by-line issue detection with severity levels
- Suggested fixes and patches
- Supports multiple programming languages

#### Code Explanation
- Natural language explanations of complex code
- Context-aware analysis
- Selection-based explanations
- Interactive Q&A about your code

#### Smart Refactoring
- AI-suggested code improvements
- Performance optimization recommendations
- Code style and readability enhancements
- Side-by-side diff view for changes

#### Test Generation
- Automatic unit test creation
- Framework-specific test generation (Jest, Pytest, JUnit, etc.)
- Edge case coverage
- Boilerplate reduction

#### AI Chat Assistant
- Repository-aware conversations
- Code-specific queries
- Multi-file context understanding
- Real-time assistance

### 💻 Multi-Language Code Execution

Execute code directly in the browser with support for:
- **JavaScript/TypeScript** - Node.js runtime
- **Python** - Python 3.8+ interpreter
- **C/C++** - GCC/G++ compilation and execution
- **Java** - JDK compilation and runtime
- **Go** - Go runtime execution

**Execution Features:**
- Real-time output streaming
- Error highlighting and stack traces
- 3-second timeout protection
- Sandboxed environment
- Input/output handling
- Keyboard shortcut: `Ctrl+Enter`

### 🌐 Live Web Preview

- Real-time HTML/CSS/JavaScript rendering
- Iframe-based secure preview
- Auto-refresh on file save
- No caching for instant updates
- Responsive preview window
- Full-screen preview mode

### 📁 Advanced Project Management

- Multi-project workspace
- Hierarchical file tree navigation
- Drag-and-drop file upload
- Project export as ZIP
- File search and filtering
- Recent projects tracking
- Project templates

### 🎨 Modern User Interface

- **Monaco Editor** - VS Code's editor engine
- Syntax highlighting for 50+ languages
- IntelliSense and autocomplete
- Dark/Light theme toggle
- Responsive design for all devices
- Mobile-friendly navigation
- Customizable editor settings
- Split-pane layout

### 🔐 User Management

- JWT-based authentication
- Secure password hashing
- User profiles and settings
- Project ownership and permissions
- Session management


## 🏗️ Architecture

CodeFlux follows a microservices architecture with four main components:

```
┌─────────────────────────────────────────────────────────────┐
│                     Frontend (Port 3000)                     │
│                  Next.js 16 + TypeScript                     │
│              Monaco Editor + Tailwind CSS                    │
└───────────────┬─────────────┬─────────────┬─────────────────┘
                │             │             │
        ┌───────▼──────┐ ┌───▼────┐ ┌─────▼──────┐
        │  AI Service  │ │  Exec  │ │  Preview   │
        │  Port 8000   │ │  8500  │ │  Port 8501 │
        │   FastAPI    │ │FastAPI │ │  FastAPI   │
        └──────┬───────┘ └────┬───┘ └─────┬──────┘
               │              │            │
        ┌──────▼──────────────▼────────────▼──────┐
        │         SQLite Database + File System    │
        │         data/dev.db + data/projects/     │
        └──────────────────────────────────────────┘
```

### Service Breakdown

#### 1. Frontend Service (Next.js)
- **Port**: 3000
- **Technology**: Next.js 16, React, TypeScript
- **Responsibilities**:
  - User interface rendering
  - Authentication and session management
  - API orchestration
  - Real-time editor updates
  - File management UI

#### 2. AI Service (FastAPI)
- **Port**: 8000
- **Technology**: Python, FastAPI, Google Gemini AI
- **Responsibilities**:
  - Code review and analysis
  - Code explanation generation
  - Refactoring suggestions
  - Test generation
  - AI chat functionality
  - Multi-provider support (Google, OpenRouter, DeepSeek, HuggingFace)

#### 3. Execution Service (FastAPI)
- **Port**: 8500
- **Technology**: Python, FastAPI, subprocess management
- **Responsibilities**:
  - Multi-language code execution
  - Compiler/interpreter management
  - Sandboxed execution environment
  - Output streaming
  - Timeout enforcement
  - Error handling

#### 4. Preview Service (FastAPI)
- **Port**: 8501
- **Technology**: Python, FastAPI, static file serving
- **Responsibilities**:
  - HTML/CSS/JS file serving
  - Live preview rendering
  - Asset management
  - CORS handling

### Data Flow

1. **User Action** → Frontend captures user input
2. **API Request** → Frontend sends request to appropriate service
3. **Service Processing** → Service processes request (AI analysis, code execution, etc.)
4. **Response** → Service returns result to frontend
5. **UI Update** → Frontend updates UI with results


## 🛠️ Tech Stack

### Frontend
| Technology | Purpose | Version |
|------------|---------|---------|
| **Next.js** | React framework with SSR | 16.0+ |
| **TypeScript** | Type-safe JavaScript | 5.0+ |
| **React** | UI library | 19.0+ |
| **Tailwind CSS** | Utility-first CSS | 3.4+ |
| **shadcn/ui** | Component library | Latest |
| **Monaco Editor** | Code editor (VS Code engine) | Latest |
| **Drizzle ORM** | TypeScript ORM | Latest |
| **Lucide React** | Icon library | Latest |

### Backend Services
| Technology | Purpose | Version |
|------------|---------|---------|
| **FastAPI** | Python web framework | 0.100+ |
| **Python** | Backend language | 3.8+ |
| **Uvicorn** | ASGI server | Latest |
| **Pydantic** | Data validation | 2.0+ |
| **httpx** | Async HTTP client | Latest |

### AI & ML
| Technology | Purpose |
|------------|---------|
| **Google Gemini AI** | Primary AI provider (gemini-2.5-flash) |
| **OpenRouter** | Alternative AI provider |
| **DeepSeek** | Alternative AI provider |
| **HuggingFace** | Alternative AI provider |

### Database & Storage
| Technology | Purpose |
|------------|---------|
| **SQLite** | Relational database |
| **File System** | Project file storage |

### Development Tools
| Technology | Purpose |
|------------|---------|
| **ESLint** | JavaScript linting |
| **Prettier** | Code formatting |
| **Git** | Version control |

### Runtime Requirements
| Runtime | Purpose | Version |
|---------|---------|---------|
| **Node.js** | JavaScript execution | 18+ |
| **Python** | Python execution | 3.8+ |
| **GCC/G++** | C/C++ compilation | Latest |
| **Java JDK** | Java compilation | 11+ |
| **Go** | Go execution | 1.18+ |


## 📦 Installation

### Prerequisites

Ensure you have the following installed:

1. **Node.js** (v18 or higher)
   - Download: https://nodejs.org/
   - Verify: `node --version`

2. **Python** (3.8 or higher)
   - Download: https://www.python.org/downloads/
   - Verify: `python --version`

3. **GCC/G++** (for C/C++ execution)
   - Windows: [MinGW-w64](https://sourceforge.net/projects/mingw-w64/)
   - Linux: `sudo apt install build-essential`
   - macOS: `xcode-select --install`
   - Verify: `gcc --version`

4. **Java JDK** (11 or higher, for Java execution)
   - Download: https://adoptium.net/
   - Verify: `javac --version`

5. **Go** (1.18 or higher, for Go execution)
   - Download: https://go.dev/dl/
   - Verify: `go version`

### Step 1: Clone the Repository

```bash
git clone https://github.com/yourusername/codeflux.git
cd codeflux
```

### Step 2: Install Python Dependencies

```bash
# AI Service
cd services/ai
pip install -r requirements.txt

# Execution Service
cd ../exec
pip install -r requirements.txt

# Preview Service
cd ../preview
pip install -r requirements.txt
```

### Step 3: Install Node.js Dependencies

```bash
cd ../../apps/web
npm install
```

### Step 4: Configure Environment Variables

#### Frontend Configuration
Create `apps/web/.env`:
```env
DATABASE_URL=file:../../data/dev.db
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
AI_SERVICE_URL=http://localhost:8000
EXEC_SERVICE_URL=http://localhost:8500
PREVIEW_SERVICE_URL=http://localhost:8501
```

#### AI Service Configuration
Create `services/ai/.env`:
```env
# Google AI (Gemini) - Primary Provider (Recommended)
GOOGLE_API_KEY=your_google_api_key_here

# Alternative Providers (Optional)
OPENROUTER_API_KEY=your_openrouter_key
DEEPSEEK_API_KEY=your_deepseek_key
HF_API_KEY=your_huggingface_key

# Default Model
DEFAULT_MODEL_ID=google-gemini-flash
```

**Get API Keys:**
- Google AI: https://makersuite.google.com/app/apikey (Free tier available)
- OpenRouter: https://openrouter.ai/ (Free models available)
- DeepSeek: https://platform.deepseek.com/ (Paid)
- HuggingFace: https://huggingface.co/settings/tokens (Free tier available)

### Step 5: Initialize Database

```bash
cd apps/web
npx drizzle-kit generate
npx drizzle-kit migrate
```

### Step 6: Start the Application

#### Option A: Using the Startup Script (Windows)
```bash
START_CODEFLUX.bat
```

#### Option B: Manual Start (All Platforms)

**Terminal 1 - AI Service:**
```bash
cd services/ai
python main.py
```

**Terminal 2 - Execution Service:**
```bash
cd services/exec
python main.py
```

**Terminal 3 - Preview Service:**
```bash
cd services/preview
python main.py
```

**Terminal 4 - Frontend:**
```bash
cd apps/web
npm run dev
```

### Step 7: Access the Application

Open your browser and navigate to:
```
http://localhost:3000
```

**Service URLs:**
- Frontend: http://localhost:3000
- AI Service: http://localhost:8000
- Execution Service: http://localhost:8500
- Preview Service: http://localhost:8501


## 🎮 Usage

### Creating Your First Project

1. **Sign Up/Login**
   - Navigate to http://localhost:3000
   - Create an account or login
   - You'll be redirected to the dashboard

2. **Create a New Project**
   - Click "New Project" button
   - Enter a project name (e.g., "my-first-app")
   - Click "Create"

3. **Add Files**
   - Click "New File" in the file tree
   - Or drag and drop files into the IDE
   - Supported file types: .js, .ts, .py, .c, .cpp, .java, .go, .html, .css, etc.

### Running Code

#### JavaScript/TypeScript
```javascript
// example.js
console.log("Hello from CodeFlux!");

function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

console.log("Fibonacci(10):", fibonacci(10));
```
- Click "Run" or press `Ctrl+Enter`
- View output in the bottom panel

#### Python
```python
# example.py
def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

print(f"Factorial of 5: {factorial(5)}")
```

#### C/C++
```c
// example.c
#include <stdio.h>

int main() {
    printf("Hello from C!\n");
    return 0;
}
```

#### Java
```java
// Main.java
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello from Java!");
    }
}
```

#### Go
```go
// main.go
package main
import "fmt"

func main() {
    fmt.Println("Hello from Go!")
}
```

### Using AI Features

#### 1. Code Review
- Open any code file
- Click "Review File" button
- AI analyzes your code for:
  - Bugs and errors
  - Security vulnerabilities
  - Performance issues
  - Best practice violations
  - Code style improvements
- View issues in the "Issues" panel
- Click on issues to jump to the line

#### 2. Code Explanation
- Open a code file
- Optionally select specific code
- Click "Explain" button
- Get detailed explanation in natural language
- Ask follow-up questions

#### 3. Code Refactoring
- Open a code file
- Click "Refactor" button
- Review AI suggestions in diff view
- Apply changes or dismiss

#### 4. Test Generation
- Open a code file with functions
- Click "Generate Tests" button
- AI creates unit tests for your code
- Copy tests to a new file
- Run tests to verify

#### 5. AI Chat
- Click the chat icon
- Ask questions about your code
- Get context-aware responses
- Reference specific files or functions

### Live Preview

1. **Create HTML File**
   ```html
   <!-- index.html -->
   <!DOCTYPE html>
   <html>
   <head>
       <title>My App</title>
       <link rel="stylesheet" href="style.css">
   </head>
   <body>
       <h1>Hello CodeFlux!</h1>
       <script src="script.js"></script>
   </body>
   </html>
   ```

2. **Add CSS**
   ```css
   /* style.css */
   body {
       font-family: Arial, sans-serif;
       background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
       color: white;
       text-align: center;
       padding: 50px;
   }
   ```

3. **Add JavaScript**
   ```javascript
   // script.js
   console.log("Preview is live!");
   ```

4. **View Preview**
   - Click "Preview" button
   - See live rendering in bottom panel
   - Changes auto-refresh on save

### Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+Enter` | Run code |
| `Ctrl+S` | Save file |
| `Ctrl+/` | Toggle comment |
| `Ctrl+F` | Find in file |
| `Ctrl+H` | Find and replace |
| `Ctrl+D` | Select next occurrence |
| `Alt+Up/Down` | Move line up/down |
| `Ctrl+Shift+K` | Delete line |
| `Ctrl+]` | Indent |
| `Ctrl+[` | Outdent |


## 📚 API Documentation

### AI Service API (Port 8000)

#### POST /review-file
Analyze code for issues and improvements.

**Request:**
```json
{
  "file_path": "src/example.js",
  "content": "function add(a, b) { return a + b }",
  "language": "javascript",
  "model_id": "google-gemini-flash"
}
```

**Response:**
```json
{
  "issues": [
    {
      "line_start": 1,
      "line_end": 1,
      "type": "style",
      "severity": "info",
      "title": "Missing semicolon",
      "description": "Add semicolon at end of statement",
      "suggested_patch": "function add(a, b) { return a + b; }"
    }
  ],
  "mock": false
}
```

#### POST /explain
Get code explanation.

**Request:**
```json
{
  "content": "const result = arr.reduce((acc, val) => acc + val, 0);",
  "language": "javascript",
  "selection": null,
  "question": null,
  "model_id": "google-gemini-flash"
}
```

**Response:**
```json
{
  "explanation": "This code uses the reduce method to sum all values in an array...",
  "mock": false
}
```

#### POST /refactor
Get refactoring suggestions.

**Request:**
```json
{
  "content": "function calc(x,y){return x+y}",
  "language": "javascript",
  "selection": null,
  "goal": "improve readability",
  "model_id": "google-gemini-flash"
}
```

**Response:**
```json
{
  "refactored_code": "function calculate(x, y) {\n  return x + y;\n}",
  "explanation": "Improved function name and formatting",
  "mock": false
}
```

#### POST /generate-tests
Generate unit tests.

**Request:**
```json
{
  "content": "function add(a, b) { return a + b; }",
  "language": "javascript",
  "function_name": "add",
  "model_id": "google-gemini-flash"
}
```

**Response:**
```json
{
  "test_code": "describe('add', () => {\n  test('adds two numbers', () => {\n    expect(add(2, 3)).toBe(5);\n  });\n});",
  "framework": "jest",
  "mock": false
}
```

#### POST /chat
AI chat conversation.

**Request:**
```json
{
  "messages": [
    {"role": "user", "content": "How do I optimize this function?"}
  ],
  "current_file": "src/utils.js",
  "relevant_files": ["src/helpers.js"],
  "model_id": "google-gemini-flash"
}
```

**Response:**
```json
{
  "message": "To optimize this function, consider...",
  "mock": false
}
```

#### GET /models
Get available AI models.

**Response:**
```json
{
  "models": [
    {
      "id": "google-gemini-flash",
      "name": "Gemini 2.5 Flash",
      "provider": "google",
      "description": "Fast and efficient"
    }
  ],
  "default": "google-gemini-flash"
}
```

### Execution Service API (Port 8500)

#### POST /run
Execute code.

**Request:**
```json
{
  "language": "python",
  "code": "print('Hello World')",
  "input": ""
}
```

**Response:**
```json
{
  "output": "Hello World\n",
  "error": null,
  "execution_time": 0.05
}
```

**Supported Languages:**
- `javascript` / `typescript`
- `python`
- `c` / `cpp`
- `java`
- `go`

### Preview Service API (Port 8501)

#### GET /projects/{project_id}/{file_path}
Serve project files for preview.

**Example:**
```
GET /projects/abc123/index.html
GET /projects/abc123/css/style.css
GET /projects/abc123/js/script.js
```

### Frontend API Routes

#### POST /api/auth/register
Register new user.

#### POST /api/auth/login
Login user.

#### GET /api/projects
Get user's projects.

#### POST /api/projects
Create new project.

#### GET /api/projects/{id}/files
Get project files.

#### POST /api/projects/{id}/files/save
Save file content.

#### POST /api/projects/{id}/files/upload
Upload files.

#### GET /api/projects/{id}/download
Download project as ZIP.


## 🔒 Security

CodeFlux implements multiple security layers to ensure safe code execution and data protection:

### Authentication & Authorization
- **JWT-based Authentication**: Secure token-based auth system
- **Password Hashing**: bcrypt with salt for password storage
- **Session Management**: Secure session handling with httpOnly cookies
- **User Isolation**: Each user's projects are isolated and protected

### Code Execution Security
- **Sandboxed Environment**: Code runs in isolated temporary directories
- **Timeout Protection**: 3-second execution limit prevents infinite loops
- **No Network Access**: Executed code cannot access external networks
- **Resource Limits**: Memory and CPU usage restrictions
- **Path Traversal Prevention**: Secure file path validation
- **File Size Limits**: 200KB maximum per file upload

### API Security
- **CORS Configuration**: Restricted cross-origin requests
- **Input Validation**: Pydantic models validate all inputs
- **SQL Injection Prevention**: Parameterized queries via Drizzle ORM
- **XSS Protection**: Content sanitization and CSP headers
- **Rate Limiting**: API request throttling (recommended for production)

### Data Security
- **Environment Variables**: Sensitive data stored in .env files
- **API Key Protection**: Keys never exposed to frontend
- **Database Encryption**: SQLite with secure file permissions
- **Secure File Storage**: Project files stored with access controls

### Best Practices for Production

1. **Change Default Secrets**
   ```env
   JWT_SECRET=use-a-strong-random-secret-here
   ```

2. **Use HTTPS**
   - Deploy behind a reverse proxy (nginx, Apache)
   - Enable SSL/TLS certificates

3. **Enable Rate Limiting**
   - Add rate limiting middleware to all services
   - Prevent abuse and DDoS attacks

4. **Regular Updates**
   - Keep dependencies updated
   - Monitor security advisories

5. **Backup Strategy**
   - Regular database backups
   - Project file backups

6. **Monitoring**
   - Log all API requests
   - Monitor for suspicious activity
   - Set up alerts for errors


## 📁 Project Structure

```
codeflux/
├── apps/
│   └── web/                          # Next.js Frontend Application
│       ├── src/
│       │   ├── app/                  # Next.js App Router
│       │   │   ├── (app)/           # Authenticated routes
│       │   │   │   ├── dashboard/   # User dashboard
│       │   │   │   ├── projects/    # Project IDE
│       │   │   │   ├── settings/    # User settings
│       │   │   │   └── profile/     # User profile
│       │   │   ├── (auth)/          # Authentication routes
│       │   │   │   ├── login/       # Login page
│       │   │   │   └── register/    # Registration page
│       │   │   ├── api/             # API routes
│       │   │   │   ├── auth/        # Auth endpoints
│       │   │   │   ├── projects/    # Project endpoints
│       │   │   │   └── ai/          # AI proxy endpoints
│       │   │   ├── layout.tsx       # Root layout
│       │   │   └── page.tsx         # Landing page
│       │   ├── components/
│       │   │   ├── app/             # Application components
│       │   │   │   ├── code-editor-with-ai.tsx
│       │   │   │   ├── file-tree.tsx
│       │   │   │   ├── chat-panel.tsx
│       │   │   │   ├── code-runner-panel.tsx
│       │   │   │   └── ...
│       │   │   └── ui/              # shadcn/ui components
│       │   ├── contexts/            # React contexts
│       │   │   └── model-context.tsx
│       │   ├── db/                  # Database
│       │   │   ├── schema.ts        # Drizzle schema
│       │   │   ├── index.ts         # DB connection
│       │   │   └── migrations/      # DB migrations
│       │   ├── hooks/               # Custom React hooks
│       │   └── lib/                 # Utilities
│       │       ├── auth.ts          # Auth helpers
│       │       ├── ai-client.ts     # AI service client
│       │       └── utils.ts         # General utilities
│       ├── public/                  # Static assets
│       ├── .env                     # Environment variables
│       ├── package.json             # Dependencies
│       ├── tsconfig.json            # TypeScript config
│       ├── tailwind.config.ts       # Tailwind config
│       ├── drizzle.config.ts        # Drizzle ORM config
│       └── next.config.ts           # Next.js config
│
├── services/
│   ├── ai/                          # AI Service (Port 8000)
│   │   ├── providers/               # AI provider implementations
│   │   │   ├── google.py           # Google Gemini provider
│   │   │   ├── openrouter.py       # OpenRouter provider
│   │   │   ├── deepseek.py         # DeepSeek provider
│   │   │   ├── huggingface.py      # HuggingFace provider
│   │   │   ├── mock.py             # Mock provider (fallback)
│   │   │   ├── base.py             # Base provider class
│   │   │   └── __init__.py         # Provider factory
│   │   ├── utils/                  # Utilities
│   │   │   └── prompts.py          # AI prompt templates
│   │   ├── main.py                 # FastAPI application
│   │   ├── models.py               # Pydantic models
│   │   ├── config.py               # Configuration
│   │   ├── requirements.txt        # Python dependencies
│   │   └── .env                    # AI service env vars
│   │
│   ├── exec/                        # Execution Service (Port 8500)
│   │   ├── runtimes/               # Language runtime handlers
│   │   │   ├── javascript.py       # Node.js executor
│   │   │   ├── python.py           # Python executor
│   │   │   ├── cpp.py              # C/C++ executor
│   │   │   ├── java.py             # Java executor
│   │   │   └── go.py               # Go executor
│   │   ├── main.py                 # FastAPI application
│   │   ├── models.py               # Pydantic models
│   │   ├── sandbox.py              # Sandboxing utilities
│   │   └── requirements.txt        # Python dependencies
│   │
│   └── preview/                     # Preview Service (Port 8501)
│       ├── main.py                 # FastAPI application
│       ├── models.py               # Pydantic models
│       └── requirements.txt        # Python dependencies
│
├── data/                            # Data directory
│   ├── dev.db                      # SQLite database
│   └── projects/                   # User project files
│       └── {project-id}/           # Individual project folders
│
├── .env                            # Root environment variables
├── START_CODEFLUX.bat             # Windows startup script
├── package.json                    # Root package.json
└── README.md                       # This file
```

### Key Files Explained

#### Frontend
- **`src/app/`**: Next.js 13+ App Router with file-based routing
- **`src/components/app/code-editor-with-ai.tsx`**: Main IDE component with Monaco editor
- **`src/lib/ai-client.ts`**: Client-side API wrapper for AI service
- **`src/db/schema.ts`**: Database schema (users, projects, files)

#### AI Service
- **`providers/google.py`**: Google Gemini AI integration
- **`utils/prompts.py`**: Carefully crafted prompts for each AI feature
- **`config.py`**: Model configuration and provider selection

#### Execution Service
- **`runtimes/`**: Language-specific execution handlers
- **`sandbox.py`**: Security and isolation utilities

#### Preview Service
- **`main.py`**: Static file server with CORS support


## 🐛 Troubleshooting

### Common Issues and Solutions

#### Services Won't Start

**Problem**: Port already in use
```
Error: Address already in use (Port 3000/8000/8500/8501)
```

**Solution**:
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:3000 | xargs kill -9
```

---

**Problem**: Python module not found
```
ModuleNotFoundError: No module named 'fastapi'
```

**Solution**:
```bash
cd services/ai  # or exec/preview
pip install -r requirements.txt
```

---

#### Code Execution Issues

**Problem**: Compiler not found
```
Error: 'gcc' is not recognized as an internal or external command
```

**Solution**:
- Install the required compiler (GCC, Java JDK, Go)
- Add to system PATH
- Restart terminal/IDE

---

**Problem**: Execution timeout
```
Error: Execution timed out after 3 seconds
```

**Solution**:
- Optimize your code to run faster
- Remove infinite loops
- Reduce computational complexity

---

#### AI Features Return Mock Data

**Problem**: AI responses show "Mock Mode" badge

**Solution**:
1. Check `services/ai/.env` has valid API key:
   ```env
   GOOGLE_API_KEY=your_actual_key_here
   ```
2. Verify API key is valid at https://makersuite.google.com/app/apikey
3. Restart AI service:
   ```bash
   cd services/ai
   python main.py
   ```
4. Check service logs for errors

---

#### Preview Not Working

**Problem**: Preview shows blank page

**Solution**:
1. Ensure project has `index.html` file
2. Check Preview Service is running (Port 8501)
3. Verify project files exist in `data/projects/{project-id}/`
4. Check browser console for errors
5. Try hard refresh: `Ctrl+Shift+R`

---

#### Database Issues

**Problem**: Database locked or corrupted

**Solution**:
```bash
# Backup existing database
cp data/dev.db data/dev.db.backup

# Regenerate database
cd apps/web
npx drizzle-kit generate
npx drizzle-kit migrate
```

---

#### Authentication Issues

**Problem**: Can't login or session expires immediately

**Solution**:
1. Check `JWT_SECRET` is set in `apps/web/.env`
2. Clear browser cookies and localStorage
3. Try incognito/private browsing mode
4. Restart frontend service

---

#### Build Errors

**Problem**: Next.js build fails

**Solution**:
```bash
cd apps/web
rm -rf .next node_modules
npm install
npm run dev
```

---

### Getting Help

If you encounter issues not listed here:

1. **Check Service Logs**: Look at terminal output for error messages
2. **Browser Console**: Check for JavaScript errors (F12)
3. **Network Tab**: Verify API requests are successful
4. **GitHub Issues**: Search or create an issue
5. **API Health Checks**:
   - http://localhost:8000/health (AI Service)
   - http://localhost:8500/health (Exec Service)
   - http://localhost:8501/health (Preview Service)


## 🚀 Deployment

### Production Deployment Checklist

#### 1. Environment Configuration

**Frontend (.env)**
```env
DATABASE_URL=file:../../data/dev.db
JWT_SECRET=<generate-strong-secret>
AI_SERVICE_URL=https://your-domain.com/ai
EXEC_SERVICE_URL=https://your-domain.com/exec
PREVIEW_SERVICE_URL=https://your-domain.com/preview
NODE_ENV=production
```

**AI Service (.env)**
```env
GOOGLE_API_KEY=<your-production-key>
DEFAULT_MODEL_ID=google-gemini-flash
```

#### 2. Build Frontend

```bash
cd apps/web
npm run build
npm start  # or use PM2
```

#### 3. Deploy Services

**Using PM2 (Recommended)**
```bash
# Install PM2
npm install -g pm2

# Start services
pm2 start services/ai/main.py --name codeflux-ai --interpreter python3
pm2 start services/exec/main.py --name codeflux-exec --interpreter python3
pm2 start services/preview/main.py --name codeflux-preview --interpreter python3
pm2 start "npm start" --name codeflux-web --cwd apps/web

# Save configuration
pm2 save
pm2 startup
```

#### 4. Reverse Proxy (Nginx)

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # Frontend
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # AI Service
    location /ai/ {
        proxy_pass http://localhost:8000/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # Execution Service
    location /exec/ {
        proxy_pass http://localhost:8500/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # Preview Service
    location /preview/ {
        proxy_pass http://localhost:8501/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

#### 5. SSL/TLS (Let's Encrypt)

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

### Docker Deployment (Optional)

**Dockerfile (Frontend)**
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY apps/web/package*.json ./
RUN npm install
COPY apps/web .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

**Dockerfile (Services)**
```dockerfile
FROM python:3.9-slim
WORKDIR /app
COPY services/ai/requirements.txt .
RUN pip install -r requirements.txt
COPY services/ai .
EXPOSE 8000
CMD ["python", "main.py"]
```

**docker-compose.yml**
```yaml
version: '3.8'
services:
  frontend:
    build: ./apps/web
    ports:
      - "3000:3000"
    environment:
      - AI_SERVICE_URL=http://ai:8000
      - EXEC_SERVICE_URL=http://exec:8500
      - PREVIEW_SERVICE_URL=http://preview:8501
    depends_on:
      - ai
      - exec
      - preview

  ai:
    build: ./services/ai
    ports:
      - "8000:8000"
    env_file:
      - services/ai/.env

  exec:
    build: ./services/exec
    ports:
      - "8500:8500"

  preview:
    build: ./services/preview
    ports:
      - "8501:8501"
```

### Cloud Platforms

#### Vercel (Frontend Only)
```bash
cd apps/web
vercel deploy
```

#### Railway / Render
- Connect GitHub repository
- Configure build commands
- Set environment variables
- Deploy each service separately

#### AWS / GCP / Azure
- Use EC2 / Compute Engine / VM instances
- Configure security groups
- Set up load balancers
- Enable auto-scaling


## 🎯 Features Roadmap

### Completed ✅
- [x] Multi-language code execution (JS, Python, C/C++, Java, Go)
- [x] AI-powered code review
- [x] Code explanation with AI
- [x] Smart refactoring suggestions
- [x] Automatic test generation
- [x] AI chat assistant
- [x] Live web preview
- [x] Monaco editor integration
- [x] File tree navigation
- [x] Project management
- [x] User authentication
- [x] Dark/Light theme
- [x] Multi-provider AI support (Google, OpenRouter, DeepSeek, HuggingFace)

### In Progress 🚧
- [ ] Real-time collaboration (multiple users editing same file)
- [ ] Git integration (commit, push, pull)
- [ ] Terminal emulator
- [ ] Debugger integration
- [ ] Code snippets library

### Planned 📋
- [ ] VS Code extension
- [ ] Mobile app (React Native)
- [ ] Plugin system
- [ ] Custom themes
- [ ] Code templates
- [ ] Project sharing
- [ ] Team workspaces
- [ ] Code review workflow
- [ ] CI/CD integration
- [ ] Docker container execution
- [ ] Database management UI
- [ ] API testing tools
- [ ] Performance profiling
- [ ] Code metrics dashboard

## 🤝 Contributing

Contributions are welcome! Here's how you can help:

### Ways to Contribute

1. **Report Bugs**: Open an issue with detailed reproduction steps
2. **Suggest Features**: Share your ideas in GitHub Discussions
3. **Submit Pull Requests**: Fix bugs or add features
4. **Improve Documentation**: Help make docs clearer
5. **Share Feedback**: Let us know what you think

### Development Setup

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes
4. Test thoroughly
5. Commit: `git commit -m 'Add amazing feature'`
6. Push: `git push origin feature/amazing-feature`
7. Open a Pull Request

### Code Style

- **Frontend**: Follow ESLint rules, use Prettier
- **Backend**: Follow PEP 8 for Python
- **Commits**: Use conventional commits (feat:, fix:, docs:, etc.)
- **Tests**: Add tests for new features

### Pull Request Guidelines

- Keep PRs focused on a single feature/fix
- Update documentation if needed
- Add tests for new functionality
- Ensure all tests pass
- Follow existing code style

## 📄 License

This project is licensed under the MIT License - see below for details:

```
MIT License

Copyright (c) 2024 CodeFlux

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## 🙏 Acknowledgments

### Technologies
- [Next.js](https://nextjs.org/) - React framework
- [FastAPI](https://fastapi.tiangolo.com/) - Python web framework
- [Google Gemini AI](https://ai.google.dev/) - AI capabilities
- [Monaco Editor](https://microsoft.github.io/monaco-editor/) - Code editor
- [shadcn/ui](https://ui.shadcn.com/) - UI components
- [Tailwind CSS](https://tailwindcss.com/) - Styling
- [Drizzle ORM](https://orm.drizzle.team/) - Database ORM

### Inspiration
- VS Code - Editor experience
- Replit - Online IDE concept
- GitHub Copilot - AI assistance

## 📞 Contact & Support

### Project Links
- **GitHub**: https://github.com/yourusername/codeflux
- **Issues**: https://github.com/yourusername/codeflux/issues
- **Discussions**: https://github.com/yourusername/codeflux/discussions

### Author
- **Name**: Your Name
- **Email**: your.email@example.com
- **LinkedIn**: https://linkedin.com/in/yourprofile
- **Portfolio**: https://yourportfolio.com

### Support the Project
If you find CodeFlux useful, consider:
- ⭐ Starring the repository
- 🐛 Reporting bugs
- 💡 Suggesting features
- 📢 Sharing with others
- 🤝 Contributing code

---

<div align="center">

**Built with ❤️ using Next.js, FastAPI, and Google Gemini AI**

⭐ Star this repo if you find it useful!

[Report Bug](https://github.com/yourusername/codeflux/issues) · [Request Feature](https://github.com/yourusername/codeflux/issues) · [Documentation](https://github.com/yourusername/codeflux/wiki)

</div>

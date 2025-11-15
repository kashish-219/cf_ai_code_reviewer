cat > README.md << 'EOF'
# CF AI Code Reviewer

An intelligent AI-powered code review assistant built entirely on Cloudflare's platform, demonstrating the complete suite of Cloudflare AI and Workers technologies.

## 🎯 Project Overview

This application provides real-time AI-powered code review and analysis through an interactive chat interface. It leverages Cloudflare's cutting-edge AI infrastructure to help developers improve their code quality instantly.

## 🏗️ Architecture Components

This project demonstrates all required Cloudflare components:

### ✅ 1. LLM Integration
- **Workers AI** with `@cf/meta/llama-3.3-70b-instruct-fp8-fast`
- Real-time code analysis and conversational AI assistance
- Context-aware responses based on code and conversation history

### ✅ 2. Workflow & Coordination
- **Durable Objects** for session state management
- Persistent conversation history across interactions
- User session isolation and data persistence

### ✅ 3. User Input
- **Chat Interface** via Cloudflare Pages
- Real-time message exchange
- Code submission with syntax highlighting support

### ✅ 4. Memory & State
- **D1 Database** for review history storage
- Durable Objects for in-memory session state
- Vectorize for semantic code search (optional feature)

## 🚀 Live Demo

**Deployed URL:** `https://cf-ai-code-reviewer.<your-subdomain>.workers.dev`

*(Will be updated after deployment)*

## 📋 Features

- 🤖 **AI Code Review**: Instant analysis of code quality, bugs, and improvements
- 💬 **Interactive Chat**: Ask questions about your code in natural language
- 📝 **Multi-Language Support**: JavaScript, Python, Java, TypeScript, C++, Go
- 💾 **Session Persistence**: Conversations saved across page reloads
- 📊 **Review History**: Track all your past code reviews
- 🎨 **Modern UI**: Clean, responsive interface with dark mode

## 🛠️ Technology Stack

| Component | Technology |
|-----------|-----------|
| Runtime | Cloudflare Workers |
| LLM | Workers AI (Llama 3.3 70B) |
| State Management | Durable Objects |
| Database | D1 (SQLite) |
| Vector Search | Vectorize |
| Framework | Hono.js |
| Frontend | Vanilla JS + Tailwind CSS |
| Language | TypeScript |

## 📦 Project Structure
```
cf_ai_code_reviewer/
├── src/
│   ├── index.ts           # Main Worker API
│   ├── durable-object.ts  # Session state management
│   └── workflow.ts        # Multi-step AI workflow
├── public/
│   ├── index.html         # Chat interface
│   └── app.js            # Frontend logic
├── wrangler.toml          # Cloudflare configuration
├── package.json
├── tsconfig.json
├── README.md              # This file
└── PROMPTS.md            # AI prompts documentation
```

## 🚦 Getting Started

### Prerequisites

- Node.js (v16+)
- Cloudflare account (free tier works!)
- Wrangler CLI

### Installation & Deployment

1. **Clone the repository**
```bash
git clone https://github.com/YOUR-USERNAME/cf_ai_code_reviewer.git
cd cf_ai_code_reviewer
```

2. **Install dependencies**
```bash
npm install
```

3. **Login to Cloudflare**
```bash
npx wrangler login
```

4. **Set up workers.dev subdomain** (one-time)
   - Go to https://dash.cloudflare.com/workers-and-pages
   - Create your subdomain if prompted

5. **Deploy the application**
```bash
npx wrangler deploy
```

6. **Access your app**
   - Your app will be live at: `https://cf-ai-code-reviewer.<your-subdomain>.workers.dev`

## 🧪 Testing the Application

### Option 1: Use the Deployed Link (Recommended)

Simply visit the deployed URL and:

1. The chat interface loads automatically
2. Paste code in the left editor panel
3. Select the programming language
4. Click **"Review Code"** for instant AI analysis
5. Or ask questions in the chat panel

### Option 2: Local Development (Requires macOS 13.5+)
```bash
# Start dev server
npx wrangler dev

# Visit http://localhost:8787
```

**Note:** Local development requires macOS 13.5+ or Linux with glibc 2.35+. If your OS is older, use the deployed link instead.

## 📝 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/session/create` | POST | Create new chat session |
| `/api/chat` | POST | Send message to AI |
| `/api/review` | POST | Get code review |
| `/api/review/save` | POST | Save review to database |
| `/api/reviews/:userId` | GET | Get review history |

## 🔑 Key Implementation Details

### 1. Durable Objects for State
- Each user session stored in a separate Durable Object
- Conversation history persisted across requests
- Code snippets stored for context

### 2. Workers AI Integration
- Llama 3.3 70B model for high-quality responses
- Context-aware prompts with conversation history
- Optimized for code review tasks

### 3. D1 Database Schema
```sql
CREATE TABLE reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  code TEXT NOT NULL,
  language TEXT NOT NULL,
  structure_analysis TEXT,
  bug_analysis TEXT,
  improvements TEXT,
  created_at TEXT NOT NULL
);
```

## 🎓 Learning Outcomes

This project demonstrates:
- ✅ Building production AI applications on Cloudflare
- ✅ Managing stateful interactions with Durable Objects
- ✅ Implementing RESTful APIs with Hono.js
- ✅ Database design and queries with D1
- ✅ Frontend-backend integration
- ✅ TypeScript development with Workers

## 🤝 AI Assistance

This project was developed with AI assistance. All prompts and interactions are documented in `PROMPTS.md` as required.

## 📄 License

MIT License - Feel free to use for learning and reference

## 👤 Author

**Kashish Khatri**
- MS Computer Science @ Northeastern University
- GitHub: [@YOUR-USERNAME]
- LinkedIn: [Your LinkedIn]

---

**Built for Cloudflare's AI Application Assignment**
EOF
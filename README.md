# ContentAI

A full-stack AI content generation web application built with the **PERN stack** (PostgreSQL, Express, React, Node.js), **Prisma ORM**, and **Google Gemini** via LangChain. Users can register, sign in, generate blogs, YouTube descriptions, and social media captions, and manage their saved content from a dashboard.

## Features

- **Authentication:** Secure user registration and login using `bcrypt` password hashing and JWT stored in HTTP-only cookies.
- **AI Content Generation:** Powered by Google Gemini (`gemini-2.5-flash`) via `@langchain/google-genai` for:
  - Blog Posts (`BLOG`)
  - YouTube Descriptions (`YOUTUBE_DESCRIPTION`)
  - Social Media Captions (`SOCIAL_CAPTION`)
- **Content Dashboard:** View previously generated content with pagination and one-click copy to clipboard.
- **PostgreSQL + Prisma:** Type-safe database access and schema migrations with Prisma 7 and `@prisma/adapter-pg`.

## Tech Stack

### Frontend
- React 19 & Vite
- React Router v7
- Tailwind CSS v4 & shadcn/ui (`@base-ui/react`)
- Axios & Lucide Icons

### Backend
- Node.js & Express 5
- PostgreSQL & Prisma ORM (`@prisma/client`, `@prisma/adapter-pg`, `pg`)
- LangChain (`@langchain/core`, `@langchain/google-genai`)
- JWT (`jsonwebtoken`), `bcrypt`, `cookie-parser`, `cors`

## Project Structure

```text
ContentAI/
├── Backend/
│   ├── config/          # Prisma client & Gemini LLM configuration
│   ├── controllers/     # Auth & content route handlers
│   ├── middlewares/     # JWT authentication middleware (isAuth)
│   ├── prisma/          # Prisma schema & migrations
│   ├── routes/          # Express routers (/api/auth, /api/content)
│   └── server.js        # Express app entry point
└── Frontend/
    └── src/
        ├── components/  # Navbar & shadcn/ui components
        ├── pages/       # Login, Register, Dashboard, GenerateContent
        ├── api.js       # Axios instance with credentials
        └── App.jsx      # Routes & auth state
```

## Getting Started

### Prerequisites
- Node.js (v18+)
- PostgreSQL database (local or hosted, e.g., Neon / Supabase / Render)
- Google Gemini API key

### 1. Clone the repository
```bash
git clone https://github.com/<your-username>/ContentAI.git
cd ContentAI
```

### 2. Backend Setup
```bash
cd Backend
npm install
```

Create a `.env` file in `Backend/`:
```env
PORT=8000
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?sslmode=require"
JWT_SECRET="your_jwt_secret_key"
CLIENT_URL="http://localhost:5173"
GOOGLE_API_KEY="your_google_gemini_api_key"
```

Run Prisma migrations and start the backend server:
```bash
npx prisma migrate dev
npm run dev
```

### 3. Frontend Setup
```bash
cd ../Frontend
npm install
```

Create a `.env` file in `Frontend/`:
```env
VITE_SERVER_URL="http://localhost:8000"
```

Start the frontend development server:
```bash
npm run dev
```

The app will be available at `http://localhost:5173` and the API at `http://localhost:8000`.

## API Endpoints

### Auth (`/api/auth`)
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/createUser` | No | Register a new user |
| `POST` | `/api/auth/login` | No | Log in and set auth cookie |
| `GET` | `/api/auth/logout` | No | Clear auth cookie |
| `GET` | `/api/auth/get-me` | Yes | Get current authenticated user |

### Content (`/api/content`)
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/content/generate` | Yes | Generate & save AI content |
| `GET` | `/api/content/my-content` | Yes | Fetch paginated user content |

### Health
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | No | Server health check |

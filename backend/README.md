# Note-Genious Backend

## Setup

1. Clone the repo and install dependencies:
   ```bash
   cd backend
   npm install
   ```

2. Create a free [MongoDB Atlas](https://www.mongodb.com/atlas/database) cluster and get your connection string.

3. Copy `.env.example` to `.env` and fill in your values:
   - `MONGODB_URI` (from Atlas)
   - `JWT_SECRET` (any random string)
   - `GROQ_API_KEY` (get from Groq or use a placeholder)
   - `GROQ_API_URL` (default provided)

4. Start the server:
   ```bash
   npm run dev
   ```

## API Endpoints
See main project README for endpoint details. 
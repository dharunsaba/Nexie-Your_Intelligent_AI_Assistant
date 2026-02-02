# NEXIE - Your Intelligent AI Assistant 🤖

Nexie is a smart, versatile AI assistant designed to provide accurate, engaging, and context-aware interactions. Whether you need a serious professional helper, a witty companion, or a motivational coach, Nexie adapts to your needs with ease.

Built with a robust Python Flask backend and a modern, responsive React frontend.

## ✨ Features

- **🧠 Multiple Personalities**: Switch instantly between different modes:
  - **Serious**: Professional, concise, and grounded answers.
  - **Funny**: Witty, sarcastic, and entertaining responses.
  - **Motivational**: High-energy, encouraging, and supportive.
  - **Educational**: Clear, informative, and focused on learning.
- **💬 Context-Aware Conversations**: Remembers previous interactions within the session for a natural flow.
- **📜 Chat History**: Automatically saves and retrieves your conversation history.
- **⚡ Real-Time Responses**: Powered by advanced LLMs via OpenRouter (GPT-4o-mini).
- **🎨 Modern UI**: sleek interface built with Shadcn UI and TailwindCSS, featuring dark mode support and smooth animations.

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 18 (Vite)
- **Language**: TypeScript
- **Styling**: TailwindCSS
- **UI Components**: Shadcn UI (@radix-ui)
- **State/Data Fetching**: React Query, React Hook Form
- **Icons**: Lucide React

### Backend
- **Framework**: Flask
- **Language**: Python 3.x
- **Database**: SQLAlchemy (SQLite/PostgreSQL)
- **AI Integration**: OpenAI SDK (OpenRouter)
- **Utilities**: Python-dotenv, Flask-CORS

## 📦 Installation

Follow these steps to set up the project locally.

### Prerequisites
- [Node.js](https://nodejs.org/) (v16+)
- [Python](https://www.python.org/) (v3.8+)

### 1️⃣ Backend Setup

Navigate to the backend directory and set up the Python environment.

```bash
cd backend

# Create a virtual environment
python -m venv .venv

# Activate the virtual environment
# On Windows:
.venv\Scripts\activate
# On macOS/Linux:
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

**Configuration:**
Create a `.env` file in the `backend` directory and add your API key:
```env
OPENROUTER_API_KEY=your_api_key_here
```

**Run the Server:**
```bash
python main.py
```
The backend will start at `http://localhost:8000` (or the port specified in your environment).

### 2️⃣ Frontend Setup

Open a new terminal, navigate to the frontend directory, and install dependencies.

```bash
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```
The application will operate at `http://localhost:5173`.

## 🎯 Usage

1. **Launch**: Ensure both the Backend and Frontend servers are running.
2. **Interact**: Open your browser to the frontend URL.
3. **Select Personality**: Use the interface to choose how you want Nexie to behave (e.g., set to "Funny").
4. **Chat**: Type your message and hit send!

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.
from flask import Flask, request, jsonify
from dotenv import load_dotenv
from pathlib import Path
from flask_cors import CORS
import traceback
from openai import OpenAI

# ✅ Load environment from .env in current folder
env_path = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=env_path)

import os
import sys
from flask_sqlalchemy import SQLAlchemy
from config import Config, db, Conversation, ChatHistory
from datetime import datetime


# ✅ Debug print
api_key = os.getenv("OPENROUTER_API_KEY")
print("DEBUG: API Key Loaded?", bool(api_key))

if not api_key:
    print("[X] ERROR: API key missing. Add it to .env or .env.txt as OPENROUTER_API_KEY.")
    sys.exit(1)


# Configure OpenAI for OpenRouter
client = OpenAI(
    api_key=api_key,
    base_url="https://openrouter.ai/api/v1"
)

print("✅ OpenRouter API connected successfully.")

# Initialize Flask app
app = Flask(__name__)
app.config.from_object(Config)
db.init_app(app)
CORS(app)  # Enable CORS for frontend connection



with app.app_context():
    db.create_all()

@app.route('/ask', methods=['POST'])
def ask_nexie():
    try:
        data = request.get_json()
        user_text = data.get('text', '').strip()[:500]  # Limit input to 500 chars
        personality = data.get('personality', 'serious').lower()
        conversation_id = data.get('conversation_id')
        if conversation_id:
            try:
                conversation_id = int(conversation_id)
            except ValueError:
                conversation_id = None
        
        chat_history = data.get('chat_history', [])

        if not user_text:
            return jsonify({"error": "No input provided."}), 400

        # Handle conversation creation
        if not conversation_id:
            # Create new conversation with title based on first message
            title = user_text[:80] + "..." if len(user_text) > 80 else user_text
            new_conv = Conversation(title=title)
            db.session.add(new_conv)
            db.session.commit()
            conversation_id = new_conv.id
        else:
            # Verify conversation exists
            conversation = Conversation.query.get(conversation_id)
            if not conversation:
                # Fallback if invalid ID
                title = user_text[:80] + "..." if len(user_text) > 80 else user_text
                new_conv = Conversation(title=title)
                db.session.add(new_conv)
                db.session.commit()
                conversation_id = new_conv.id

        # Define personality style
        system_prompt = (
            "You're NEXIE, a smart, friendly AI assistant. "
            "Respond instantly with short, clear, practical answers. "
            "Be casual, human, and confident. "
            "Avoid over-explaining unless asked. "
            "Use emojis sparingly 😄💡 when they add value. "
            "Prioritize speed, clarity, and usefulness over flair."
        )

        if personality == 'funny':
            system_prompt += "Make it fun, sarcastic when appropriate, witty, and meme-like. 😂"
        elif personality == 'motivational':
            system_prompt += "Be encouraging, energetic, and speak like a supportive life coach 💪."
        elif personality == 'serious':
            system_prompt += "Stay clear, grounded, confident and professional 💼."
        elif personality == 'educational':
            system_prompt += "Stay clear, educational purpose, confident and professional 💼."

        # Build conversation history for model context
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": "Hey Nexie! How's your AI life going?"},
            {"role": "assistant", "content": "Hey hey! 😄 Running at full speed in the digital world. What’s up with you?"}
        ]

        # optimization: limit to last 6 messages (3 turns)
        recent_history = chat_history[-6:] if len(chat_history) > 6 else chat_history
        for msg in recent_history:
            role = 'user' if msg['type'] == 'user' else 'assistant'
            messages.append({'role': role, 'content': msg['text']})

        messages.append({'role': 'user', 'content': user_text})

        # Call OpenRouter model
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=messages,
            temperature=0.85,
            top_p=0.95,
            max_tokens=150,
        )

        reply = response.choices[0].message.content
        
        # Save to DB
        try:
            chat_entry = ChatHistory(
                conversation_id=conversation_id,
                user_text=user_text, 
                bot_response=reply, 
                personality=personality
            )
            db.session.add(chat_entry)
            db.session.commit()
        except Exception as db_e:
            print(f"Error saving to DB: {db_e}")

        return jsonify({
            "response": reply, 
            "id": chat_entry.id if chat_entry else None,
            "conversation_id": conversation_id
        })

    except Exception as e:
        traceback.print_exc()  # <-- prints error in terminal
        return jsonify({"error": f"Internal Server Error: {str(e)}"}), 500

# Fetch list of conversations
@app.route('/history', methods=['GET'])
def get_conversations():
    conversations = Conversation.query.order_by(Conversation.created_at.desc()).limit(50).all()
    return jsonify([c.to_dict() for c in conversations])

# Fetch messages for a specific conversation
@app.route('/chat/<int:conversation_id>', methods=['GET'])
def get_chat_messages(conversation_id):
    messages = ChatHistory.query.filter_by(conversation_id=conversation_id).order_by(ChatHistory.timestamp.asc()).all()
    # Convert to frontend message format
    frontend_messages = []
    for msg in messages:
        # User message
        frontend_messages.append({
            "id": f"u_{msg.id}",
            "role": "user",
            "content": msg.user_text,
            "timestamp": msg.timestamp.isoformat()
        })
        # Bot response
        frontend_messages.append({
            "id": f"b_{msg.id}",
            "role": "assistant",
            "content": msg.bot_response,
            "timestamp": msg.timestamp.isoformat()
        })
    return jsonify(frontend_messages)

@app.route('/suggestions', methods=['GET'])
def get_suggestions():
    try:
        # 1. Get recent conversation context (last 5 titles)
        recent_convs = Conversation.query.order_by(Conversation.created_at.desc()).limit(5).all()
        
        if not recent_convs:
            # Default suggestions if no history
            return jsonify([
                "Show me a React component", 
                "Write a Python function", 
                "Hello Nexie!"
            ])

        history_context = ", ".join([c.title for c in recent_convs])

        # 2. Ask LLM for suggestions
        prompt = (
            f"Based on the user's recent chat history: '{history_context}', "
            "suggest 3 short, engaging follow-up queries or commands that the USER "
            "would say to the AI to continue the conversation or explore related topics. "
            "Phrased as the USER. e.g. 'Explain more', 'Give me an example'. "
            "Keep them under 6 words. "
            "Return ONLY a raw JSON array of strings, e.g. [\"A\", \"B\", \"C\"]."
        )

        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[{"role": "system", "content": "You are a helpful suggestion engine."}, 
                      {"role": "user", "content": prompt}],
            temperature=0.7,
            max_tokens=100
        )
        
        content = response.choices[0].message.content.strip()
        # Clean up code blocks if present
        if content.startswith("```"):
            content = content.replace("```json", "").replace("```", "").strip()
            
        import json
        suggestions = json.loads(content)
        return jsonify(suggestions)

    except Exception as e:
        print(f"Suggestion Error: {e}")
        # Fallback on error
        return jsonify([
            "Tell me a fun fact", 
            "Debug my code", 
            "Explain quantum computing"
        ])

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 8000))
    app.run(host='0.0.0.0', port=port, debug=True)

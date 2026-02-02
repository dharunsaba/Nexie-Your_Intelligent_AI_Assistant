
from main import app, db
from sqlalchemy import text

def verify_schema():
    with app.app_context():
        try:
            # Postgres query to check columns
            result = db.session.execute(text(
                "SELECT column_name FROM information_schema.columns WHERE table_name = 'chat_history';"
            ))
            columns = [row[0] for row in result]
            print(f"Columns in chat_history: {columns}")
            
            if 'conversation_id' in columns:
                print("VERIFICATION SUCCESS: conversation_id exists.")
            else:
                print("VERIFICATION FAILED: conversation_id MISSING.")
                
        except Exception as e:
            print(f"Error checking schema: {e}")

if __name__ == "__main__":
    verify_schema()

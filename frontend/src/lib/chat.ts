export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export const generateId = () => Math.random().toString(36).substring(2, 15);


// Update return type to include optional conversation_id
export async function getAIResponse(message: string, history: Message[] = [], personality: string = 'serious', conversationId: string | null = null): Promise<{ response: string, conversationId: string | null }> {
  try {
    // Format history for backend: array of {type: 'user'|'bot', text: string}
    const formattedHistory = history.map(msg => ({
      type: msg.role === 'user' ? 'user' : 'bot',
      text: msg.content
    }));

    const response = await fetch('/api/ask', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: message,
        personality: personality,
        chat_history: formattedHistory,
        conversation_id: conversationId // Send current conversation ID
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return { response: data.response, conversationId: data.conversation_id }; // Return both response and ID
  } catch (error) {
    console.error("Error calling AI API:", error);
    return { response: "Sorry, I'm having trouble connecting to my brain right now. Please try again later.", conversationId: conversationId };
  }
}

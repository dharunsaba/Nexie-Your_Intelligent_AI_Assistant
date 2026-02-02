import { useState, useRef, useEffect, useCallback } from "react";
import { Header } from "@/components/Header";
import { ChatMessage } from "@/components/ChatMessage";
import { PromptBox } from "@/components/ui/chatgpt-prompt-input";
import { TypingIndicator } from "@/components/TypingIndicator";
import { WelcomeScreen } from "@/components/WelcomeScreen";
import { useSpeech } from "@/hooks/useSpeech";
import { Message, generateId, getAIResponse } from "@/lib/chat";

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [personality, setPersonality] = useState("serious");
  const [conversationId, setConversationId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Load a specific chat session
  const loadChat = async (id: number) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/chat/${id}`);
      const data = await res.json();
      // Convert ISO strings to Date objects
      const loadedMessages: Message[] = data.map((msg: any) => ({
        ...msg,
        timestamp: new Date(msg.timestamp)
      }));
      setMessages(loadedMessages);
      setConversationId(id.toString());
    } catch (e) {
      console.error("Failed to load chat", e);
    } finally {
      setIsLoading(false);
    }
  };

  // Start a fresh chat
  const startNewChat = () => {
    setMessages([]);
    setConversationId(null);
    setPersonality("serious"); // Reset or keep preference? Resetting for fresh start.
  };

  const handleSpeechResult = useCallback((transcript: string) => {
    // This will be used when speech is finalized
  }, []);

  const {
    isListening,
    isSpeaking,
    transcript,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
    isSupported: speechSupported,
  } = useSpeech({ onResult: handleSpeechResult });

  const handleSend = async (content: string) => {
    // Add user message
    const userMessage: Message = {
      id: generateId(),
      role: "user",
      content,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // Get AI response with current conversation ID
      const { response, conversationId: newId } = await getAIResponse(content, messages, personality, conversationId);

      // Update conversation ID if a new one was created
      if (newId && newId !== conversationId) {
        setConversationId(newId);
      }

      const assistantMessage: Message = {
        id: generateId(),
        role: "assistant",
        content: response,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Error getting response:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSpeak = (messageId: string, text: string) => {
    setSpeakingMessageId(messageId);
    speak(text);
  };

  const handleStopSpeaking = () => {
    setSpeakingMessageId(null);
    stopSpeaking();
  };

  // Stop speaking indicator when speech ends
  useEffect(() => {
    if (!isSpeaking && speakingMessageId) {
      setSpeakingMessageId(null);
    }
  }, [isSpeaking, speakingMessageId]);

  return (
    <div className="flex min-h-screen flex-col bg-background binary-pattern">
      <Header onNewChat={startNewChat} onLoadChat={loadChat} />

      <main className="flex flex-1 flex-col">
        <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col">
          {messages.length === 0 ? (
            <WelcomeScreen onSuggestionClick={handleSend} />
          ) : (
            <div className="flex-1 space-y-6 overflow-y-auto px-4 py-6">
              {messages.map((message) => (
                <ChatMessage
                  key={message.id}
                  message={message}
                  isSpeaking={speakingMessageId === message.id}
                  onSpeak={(text) => handleSpeak(message.id, text)}
                  onStopSpeaking={handleStopSpeaking}
                />
              ))}
              {isLoading && <TypingIndicator />}
              <div ref={messagesEndRef} />
            </div>
          )}

          <div className="sticky bottom-0 border-t border-border/50 bg-background/80 px-4 py-4 backdrop-blur-xl">
            <div className="mx-auto max-w-3xl">
              <PromptBox
                onSend={handleSend}
                isLoading={isLoading}
                isListening={isListening}
                transcript={transcript}
                onStartListening={startListening}
                onStopListening={stopListening}
                speechSupported={speechSupported}
                personality={personality}
                onPersonalityChange={setPersonality}
              />
              <p className="mt-2 text-center text-xs text-muted-foreground">
                Nexie can make mistakes. Verify important information.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

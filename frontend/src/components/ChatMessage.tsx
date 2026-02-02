import ReactMarkdown from "react-markdown";
import { CodeBlock } from "./CodeBlock";
import { Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Message } from "@/lib/chat";

interface ChatMessageProps {
  message: Message;
  isSpeaking: boolean;
  onSpeak: (text: string) => void;
  onStopSpeaking: () => void;
}

export function ChatMessage({ message, isSpeaking, onSpeak, onStopSpeaking }: ChatMessageProps) {
  const isUser = message.role === "user";

  const handleSpeakToggle = () => {
    if (isSpeaking) {
      onStopSpeaking();
    } else {
      // Extract plain text from markdown for speech
      const plainText = message.content
        .replace(/```[\s\S]*?```/g, "Code block included.")
        .replace(/`([^`]+)`/g, "$1")
        .replace(/\*\*([^*]+)\*\*/g, "$1")
        .replace(/\*([^*]+)\*/g, "$1")
        .replace(/#+\s/g, "")
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
      onSpeak(plainText);
    }
  };

  return (
    <div
      className={cn(
        "message-appear flex w-full gap-4",
        isUser ? "justify-end" : "justify-start"
      )}
    >
      <div
        className={cn(
          "group relative max-w-[85%] rounded-2xl px-5 py-3 md:max-w-[75%]",
          isUser
            ? "bg-chat-user text-chat-user-foreground"
            : "text-foreground px-0" // Removed bg and border for clean text look
        )}
      >
        {/* Avatar indicator */}
        {!isUser && (
          <div className="mb-2 flex items-center gap-2">
            <div className="h-6 w-6 rounded-full nexie-gradient flex items-center justify-center">
              <span className="text-[10px] font-bold text-primary-foreground">N</span>
            </div>
            <span className="text-xs font-medium text-primary">Nexie</span>
          </div>
        )}

        {/* Message content */}
        <div className="prose prose-sm dark:prose-invert max-w-none">
          <ReactMarkdown
            components={{
              code({ className, children, ...props }) {
                const match = /language-(\w+)/.exec(className || "");
                const code = String(children).replace(/\n$/, "");

                if (match) {
                  return <CodeBlock language={match[1]} code={code} />;
                }

                return (
                  <code
                    className="rounded bg-secondary px-1.5 py-0.5 font-mono text-sm text-code-foreground"
                    {...props}
                  >
                    {children}
                  </code>
                );
              },
              p({ children }) {
                return <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>;
              },
              ul({ children }) {
                return <ul className="mb-2 list-disc pl-4">{children}</ul>;
              },
              ol({ children }) {
                return <ol className="mb-2 list-decimal pl-4">{children}</ol>;
              },
            }}
          >
            {message.content}
          </ReactMarkdown>
        </div>

        {/* Speak button for AI messages */}
        {!isUser && (
          <button
            onClick={handleSpeakToggle}
            className={cn(
              "mt-2 flex items-center gap-1.5 text-xs text-muted-foreground transition-all hover:text-primary",
              isSpeaking && "text-primary"
            )}
          >
            {isSpeaking ? (
              <>
                <VolumeX className="h-4 w-4" />
                <span>Stop</span>
              </>
            ) : (
              <>
                <Volume2 className="h-4 w-4" />
                <span>Listen</span>
              </>
            )}
          </button>
        )}

        {/* Timestamp */}
        <div
          className={cn(
            "mt-2 text-[10px] opacity-50",
            isUser ? "text-right" : "text-left"
          )}
        >
          {message.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </div>
      </div>
    </div>
  );
}

export function TypingIndicator() {
  return (
    <div className="message-appear flex w-full justify-start">
      <div className="flex items-center gap-3 rounded-2xl bg-chat-ai px-5 py-4 nexie-border-glow">
        <div className="h-6 w-6 rounded-full nexie-gradient flex items-center justify-center">
          <span className="text-[10px] font-bold text-primary-foreground">N</span>
        </div>
        <div className="typing-indicator flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-primary" />
          <span className="h-2 w-2 rounded-full bg-primary" />
          <span className="h-2 w-2 rounded-full bg-primary" />
        </div>
      </div>
    </div>
  );
}

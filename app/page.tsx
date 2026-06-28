"use client";

import { useEffect, useRef, useState } from "react";
import { systemPrompt, starterMessages, suggestedPrompts, botName, botAvatar } from "@/lib/data";
import ChatBubble from "@/lib/components/ChatBubble";
import TypingIndicator from "@/lib/components/TypingIndicator";
import { generateId } from "@/lib/utils";

type Message = { id: string; role: "user" | "assistant"; content: string };

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>(
    starterMessages.map((m) => ({ ...m, id: generateId() }))
  );
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [puterReady, setPuterReady] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load Puter.js
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://js.puter.com/v2/";
    script.onload = () => setPuterReady(true);
    script.onerror = () => console.warn("Puter.js failed to load");
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const sendMessage = async (content: string) => {
    if (!content.trim() || isTyping) return;

    const userMessage: Message = { id: generateId(), role: "user", content: content.trim() };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);

    try {
      if (!puterReady || !(window as any).puter) {
        throw new Error("AI not ready");
      }

      const history = messages.concat(userMessage).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const reply = await (window as any).puter.ai.chat(history, {
        system: systemPrompt,
      });

      const assistantMessage: Message = {
        id: generateId(),
        role: "assistant",
        content: reply || "Sorry, I didn't get that.",
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      console.error("AI call failed:", err);
      const errorMessage: Message = {
        id: generateId(),
        role: "assistant",
        content: "Sorry, something went wrong. Try again.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const clearChat = () => {
    setMessages(starterMessages.map((m) => ({ ...m, id: generateId() })));
    setInput("");
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <div className="flex flex-col h-full max-w-2xl mx-auto bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-300">
      {/* Header */}
      <header className="flex items-center gap-3 px-5 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
        <span className="text-3xl">{botAvatar}</span>
        <div>
          <h1 className="text-xl font-bold">{botName}</h1>
          <p className="text-sm text-blue-100">Your patient study buddy for tough concepts</p>
        </div>
        <button
          onClick={clearChat}
          className="ml-auto text-white/70 hover:text-white transition text-sm underline underline-offset-2"
        >
          Clear chat
        </button>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-gray-50">
        {messages.map((msg) => (
          <ChatBubble key={msg.id} message={msg} />
        ))}
        {isTyping && <TypingIndicator />}
        <div ref={bottomRef} />
      </div>

      {/* Suggested prompts */}
      <div className="px-4 py-2 flex gap-2 flex-wrap bg-white border-t border-gray-200">
        {suggestedPrompts.map((prompt, i) => (
          <button
            key={i}
            onClick={() => {
              setInput(prompt);
              inputRef.current?.focus();
            }}
            className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1 rounded-full transition"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input bar */}
      <div className="flex items-center gap-2 px-4 py-3 bg-white border-t border-gray-200">
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask me anything..."
          className="flex-1 border border-gray-300 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
          disabled={isTyping}
        />
        <button
          onClick={() => sendMessage(input)}
          disabled={!input.trim() || isTyping}
          className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-full px-4 py-2 text-sm font-medium transition"
        >
          Send
        </button>
      </div>
    </div>
  );
}
// recheck this

import { botAvatar, botName } from "@/lib/data";

type Message = { role: "user" | "assistant"; content: string };

export default function ChatBubble({ message }: { message: Message }) {
  const isUser = message.role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div className="flex items-end gap-2 max-w-[75%]">
        {!isUser && (
          <span className="text-2xl flex-shrink-0 mb-1">{botAvatar}</span>
        )}
        <div
          className={`px-4 py-2 rounded-2xl text-sm leading-relaxed ${
            isUser
              ? "bg-blue-600 text-white rounded-br-md"
              : "bg-gray-200 text-gray-800 rounded-bl-md"
          }`}
        >
          {message.content}
        </div>
      </div>
    </div>
  );
}

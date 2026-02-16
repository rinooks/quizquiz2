"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, UIMessage } from "ai";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  FormEvent,
} from "react";
import ChatContainer from "@/components/chat/ChatContainer";
import MessageList from "@/components/chat/MessageList";
import ChatInput from "@/components/chat/ChatInput";
import TypingIndicator from "@/components/chat/TypingIndicator";
import QuickReplyButtons from "@/components/chat/QuickReplyButtons";
import FortuneCategory from "@/components/fortune/FortuneCategory";
import { useFortuneSession } from "@/hooks/useFortuneSession";
import { BIRTH_TIMES, INITIAL_GREETING } from "@/lib/constants";

function getTextFromMessage(message: UIMessage): string {
  return message.parts
    .filter((p): p is { type: "text"; text: string } => p.type === "text")
    .map((p) => p.text)
    .join("");
}

function getQuickReplies(
  phase: string,
  userInfo: {
    name: string | null;
    gender: string | null;
    birthDate: string | null;
    birthTime: string | null;
  }
): { label: string; value: string }[] | null {
  if (phase !== "GATHERING") return null;

  if (!userInfo.name) return null;
  if (!userInfo.gender) {
    return [
      { label: "남자", value: "남자" },
      { label: "여자", value: "여자" },
    ];
  }
  if (!userInfo.birthDate) return null;
  if (!userInfo.birthTime) {
    return BIRTH_TIMES;
  }
  return null;
}

interface DisplayMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

export default function FortunePage() {
  const { session, parseInfoFromMessage, updateSession } =
    useFortuneSession();
  const [input, setInput] = useState("");
  const [displayMessages, setDisplayMessages] = useState<DisplayMessage[]>([]);
  const sessionRef = useRef(session);
  sessionRef.current = session;

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",
        body: () => ({ sessionData: sessionRef.current }),
      }),
    []
  );

  const initialMessages: UIMessage[] = useMemo(
    () => [
      {
        id: "welcome",
        role: "assistant" as const,
        parts: [{ type: "text" as const, text: INITIAL_GREETING }],
      },
    ],
    []
  );

  const { messages, sendMessage, status } = useChat({
    transport,
    messages: initialMessages,
  });

  const isLoading = status === "streaming" || status === "submitted";

  // Process messages to strip INFO tags and update session
  useEffect(() => {
    const processed = messages.map((msg) => {
      const text = getTextFromMessage(msg);
      if (msg.role === "assistant") {
        const { cleanContent, updatedInfo } = parseInfoFromMessage(text);
        if (updatedInfo) {
          updateSession(updatedInfo);
        }
        return {
          id: msg.id,
          role: msg.role as "user" | "assistant",
          content: cleanContent,
        };
      }
      return {
        id: msg.id,
        role: msg.role as "user" | "assistant",
        content: text,
      };
    });
    setDisplayMessages(processed);
  }, [messages, parseInfoFromMessage, updateSession]);

  const handleSendMessage = useCallback(
    (text: string) => {
      if (!text.trim() || isLoading) return;
      sendMessage({ text: text.trim() });
    },
    [sendMessage, isLoading]
  );

  const handleSubmit = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      handleSendMessage(input);
      setInput("");
    },
    [input, handleSendMessage]
  );

  const handleQuickReply = useCallback(
    (value: string) => {
      sendMessage({ text: value });
    },
    [sendMessage]
  );

  const handleCategorySelect = useCallback(
    (prompt: string) => {
      sendMessage({ text: prompt });
    },
    [sendMessage]
  );

  const quickReplies = getQuickReplies(session.phase, session.userInfo);
  const showTyping =
    isLoading && messages[messages.length - 1]?.role === "user";
  const showCategories =
    session.phase === "FORTUNE" && !isLoading && !quickReplies;
  const lastMessageIsAssistant =
    displayMessages.length > 0 &&
    displayMessages[displayMessages.length - 1]?.role === "assistant";

  return (
    <ChatContainer>
      <MessageList messages={displayMessages} />

      {showTyping && (
        <div className="px-3 pb-2 md:px-6">
          <div className="mx-auto max-w-2xl">
            <TypingIndicator />
          </div>
        </div>
      )}

      {quickReplies && !isLoading && lastMessageIsAssistant && (
        <QuickReplyButtons
          options={quickReplies}
          onSelect={handleQuickReply}
          disabled={isLoading}
        />
      )}

      {showCategories && lastMessageIsAssistant && (
        <FortuneCategory
          onSelect={handleCategorySelect}
          disabled={isLoading}
        />
      )}

      <ChatInput
        input={input}
        isLoading={isLoading}
        onInputChange={setInput}
        onSubmit={handleSubmit}
      />
    </ChatContainer>
  );
}

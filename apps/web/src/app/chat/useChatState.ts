import { useAuthStore } from "@/hooks/AuthHook";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export  const UseChat=()=>{
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
const router = useRouter();

useEffect(() => {
  if (!isAuthenticated) {
    router.replace("/login");
  }
}, [isAuthenticated]);

    const [selectedModel, setSelectedModel] = useState("gemini-2.5-flash-lite");

  const selectedModelRef = useRef(selectedModel);
  selectedModelRef.current = selectedModel;

  const [input, setInput] = useState('');

  const [chats, setChats] = useState<any[]>([]);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);

  const { messages, sendMessage, status, setMessages } = useChat({
    transport: new DefaultChatTransport({
      api: `${process.env.NEXT_PUBLIC_API_URL}/chat`,
      body: () => ({ model: selectedModelRef.current })
    }),
  });

  /* ---------------------------
     LOAD CHATS FROM LOCALSTORAGE
  ----------------------------*/
  useEffect(() => {

    const storedChats = localStorage.getItem('ai-chats');
    const storedActiveChat = localStorage.getItem('active-chat');

    if (storedChats) {

      const parsedChats = JSON.parse(storedChats);
      setChats(parsedChats);

      if (storedActiveChat) {

        setActiveChatId(storedActiveChat);

        const active = parsedChats.find((c: any) => c.id === storedActiveChat);

        if (active) {
          setMessages(active.messages || []);
        }

      }

    }

  }, []);

  /* ---------------------------
     SAVE CHATS
  ----------------------------*/
  useEffect(() => {
    localStorage.setItem('ai-chats', JSON.stringify(chats));
  }, [chats]);

  /* ---------------------------
     SAVE ACTIVE CHAT
  ----------------------------*/
  useEffect(() => {

    if (activeChatId) {
      localStorage.setItem('active-chat', activeChatId);
    }

  }, [activeChatId]);

  /* ---------------------------
     SYNC CHAT MESSAGES
  ----------------------------*/
  useEffect(() => {

    if (!activeChatId) return;

    setChats(prev =>
      prev.map(chat =>
        chat.id === activeChatId
          ? { ...chat, messages }
          : chat
      )
    );

  }, [messages, activeChatId]);

  /* ---------------------------
     ACTIVE CHAT
  ----------------------------*/
  const activeChat = chats.find(c => c.id === activeChatId);
  const displayedMessages = activeChat ? activeChat.messages : messages;

  return {
    setActiveChatId,
    setMessages,
    chats,
    setChats,
    activeChatId,
    selectedModel,
    displayedMessages,
    messages,
    input,
    setInput,
    setSelectedModel,
    sendMessage,
    status
  }
}
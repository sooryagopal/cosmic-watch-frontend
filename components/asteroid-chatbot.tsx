'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { 
  MessageSquare, 
  Send, 
  Volume2, 
  VolumeX, 
  Trash2, 
  Minimize2, 
  Maximize2,
  Bot,
  User,
  Sparkles
} from 'lucide-react';
import { AsteroidChatbotService, TextToSpeechService, ChatMessage } from '@/lib/chatbot-service';

interface AsteroidChatbotProps {
  asteroidData?: any[];
}

export function AsteroidChatbot({ asteroidData }: AsteroidChatbotProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '0',
      role: 'assistant',
      content: "👋 Hello! I'm your Cosmic Watch AI assistant. I can answer questions about asteroids, explain risk assessments, and help you understand the data. Try asking me about high-risk objects or X-Risk scores!",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  
  const chatbotService = useRef(AsteroidChatbotService.getInstance());
  const ttsService = useRef(new TextToSpeechService());
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    chatbotService.current.addMessage(userMessage);
    setInput('');
    setIsLoading(true);

    try {
      const response = await chatbotService.current.processQuery(input.trim(), asteroidData);
      
      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);
      chatbotService.current.addMessage(assistantMessage);

      // Speak the response if TTS is enabled
      if (ttsEnabled) {
        speakMessage(response);
      }
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "I'm sorry, I encountered an error processing your request. Please try again.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const speakMessage = (text: string) => {
    setIsSpeaking(true);
    ttsService.current.speak(text, { rate: 1.1, pitch: 1.0, volume: 0.9 });
    
    // Poll for speaking status
    const checkSpeaking = setInterval(() => {
      if (!ttsService.current.getIsSpeaking()) {
        setIsSpeaking(false);
        clearInterval(checkSpeaking);
      }
    }, 200);
  };

  const toggleTTS = () => {
    if (isSpeaking) {
      ttsService.current.stop();
      setIsSpeaking(false);
    }
    setTtsEnabled(!ttsEnabled);
  };

  const stopSpeaking = () => {
    ttsService.current.stop();
    setIsSpeaking(false);
  };

  const clearChat = () => {
    setMessages([{
      id: '0',
      role: 'assistant',
      content: "Chat cleared! How can I help you with asteroid information?",
      timestamp: new Date()
    }]);
    chatbotService.current.clearHistory();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTimestamp = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  // Floating chat button when minimized/closed
  if (!isOpen) {
    return (
      <div className="fixed bottom-6 right-6 z-50">
        <Button
          onClick={() => setIsOpen(true)}
          size="lg"
          className="h-16 w-16 rounded-full shadow-2xl bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 hover:from-blue-500 hover:via-purple-500 hover:to-pink-500 transition-all duration-300 hover:scale-110"
        >
          <MessageSquare className="h-7 w-7 text-white" />
          <span className="absolute -top-1 -right-1 flex h-5 w-5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-5 w-5 bg-blue-500"></span>
          </span>
        </Button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <Card className="w-[420px] h-[600px] flex flex-col shadow-2xl border-2 border-blue-500/30 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 backdrop-blur-xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-blue-500/20 bg-gradient-to-r from-blue-950/50 to-purple-950/50">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Bot className="h-8 w-8 text-blue-400" />
              <Sparkles className="absolute -top-1 -right-1 h-4 w-4 text-yellow-400 animate-pulse" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-white">Cosmic AI</h3>
              <p className="text-xs text-blue-300">Asteroid Intelligence Assistant</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isSpeaking && (
              <Button
                variant="ghost"
                size="icon"
                onClick={stopSpeaking}
                className="h-8 w-8 text-red-400 hover:text-red-300"
              >
                <VolumeX className="h-4 w-4" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTTS}
              className={`h-8 w-8 ${ttsEnabled ? 'text-green-400' : 'text-gray-500'}`}
            >
              {ttsEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={clearChat}
              className="h-8 w-8 text-gray-400 hover:text-white"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen(false)}
              className="h-8 w-8 text-gray-400 hover:text-white"
            >
              <Minimize2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Messages Area */}
        <ScrollArea className="flex-1 p-4">
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {message.role === 'assistant' && (
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center ring-2 ring-blue-400/30">
                    <Bot className="h-4 w-4 text-white" />
                  </div>
                )}
                
                <div className={`flex flex-col gap-1 max-w-[75%] ${message.role === 'user' ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`rounded-2xl px-4 py-3 ${
                      message.role === 'user'
                        ? 'bg-gradient-to-br from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-500/20'
                        : 'bg-slate-800/80 text-gray-100 border border-blue-500/20 backdrop-blur-sm'
                    }`}
                  >
                    <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                      {message.content}
                    </p>
                  </div>
                  <span className="text-xs text-gray-500 px-2">
                    {formatTimestamp(message.timestamp)}
                  </span>
                </div>

                {message.role === 'user' && (
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center ring-2 ring-green-400/30">
                    <User className="h-4 w-4 text-white" />
                  </div>
                )}
              </div>
            ))}
            
            {isLoading && (
              <div className="flex gap-3 justify-start">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center ring-2 ring-blue-400/30">
                  <Bot className="h-4 w-4 text-white" />
                </div>
                <div className="bg-slate-800/80 rounded-2xl px-4 py-3 border border-blue-500/20">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                    <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                    <span className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        {/* Input Area */}
        <div className="p-4 border-t border-blue-500/20 bg-slate-900/50">
          {ttsEnabled && (
            <div className="mb-2 flex items-center gap-2">
              <Badge variant="outline" className="text-xs border-green-500/30 text-green-400">
                <Volume2 className="h-3 w-3 mr-1" />
                Voice enabled
              </Badge>
              {isSpeaking && (
                <Badge variant="outline" className="text-xs border-red-500/30 text-red-400 animate-pulse">
                  Speaking...
                </Badge>
              )}
            </div>
          )}
          
          <div className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask about asteroids..."
              className="flex-1 bg-slate-800/50 border-blue-500/30 focus:border-blue-500 text-white placeholder:text-gray-500"
              disabled={isLoading}
            />
            <Button
              onClick={handleSendMessage}
              disabled={isLoading || !input.trim()}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
          
          <p className="text-xs text-gray-500 mt-2 text-center">
            Ask me about risks, sizes, speeds, or specific asteroids!
          </p>
        </div>
      </Card>
    </div>
  );
}

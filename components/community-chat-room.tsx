'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Users, Send, MessageCircle, LogOut } from 'lucide-react';
import socketService from '@/lib/socket-service';

interface Message {
  username: string;
  message: string;
  timestamp: Date;
  id: string;
}

interface CommunityChatProps {
  roomId?: string;
  username?: string;
}

export function CommunityChatRoom({ 
  roomId = 'cosmic-watch-global',
  username = 'Explorer'
}: CommunityChatProps) {
  const [connected, setConnected] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set());
  const [onlineUsers, setOnlineUsers] = useState(1);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout>();

  // Initialize WebSocket connection
  useEffect(() => {
    const initializeSocket = async () => {
      try {
        await socketService.connect();
        socketService.joinRoom(roomId, username);
        setConnected(true);

        // Listen for messages
        socketService.onMessageReceived((message) => {
          setMessages((prev) => [...prev, message]);
        });

        // Listen for user joined
        socketService.onUserJoined((data) => {
          setMessages((prev) => [
            ...prev,
            {
              username: 'System',
              message: data.message,
              timestamp: new Date(data.timestamp),
              id: 'system',
            },
          ]);
          setOnlineUsers((prev) => prev + 1);
        });

        // Listen for user left
        socketService.onUserLeft((data) => {
          setMessages((prev) => [
            ...prev,
            {
              username: 'System',
              message: data.message,
              timestamp: new Date(data.timestamp),
              id: 'system',
            },
          ]);
          setOnlineUsers((prev) => Math.max(1, prev - 1));
        });

        // Listen for typing indicators
        socketService.onUserTyping((data) => {
          setTypingUsers((prev) => {
            const newSet = new Set(prev);
            newSet.add(data.username);
            setTimeout(() => {
              setTypingUsers((current) => {
                const updated = new Set(current);
                updated.delete(data.username);
                return updated;
              });
            }, 2000);
            return newSet;
          });
        });

        // Load existing messages
        socketService.onLoadMessages((loadedMessages) => {
          setMessages(loadedMessages);
        });
      } catch (error) {
        console.error('Failed to connect to chat:', error);
        setConnected(false);
      }
    };

    initializeSocket();

    return () => {
      socketService.leaveRoom(roomId, username);
    };
  }, [roomId, username]);

  // Auto-scroll to newest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || !connected) return;

    socketService.sendMessage(roomId, username, inputMessage);
    setInputMessage('');
    setIsTyping(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputMessage(e.target.value);

    // Send typing indicator
    if (!isTyping) {
      setIsTyping(true);
      socketService.sendTypingIndicator(roomId, username);

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      typingTimeoutRef.current = setTimeout(() => {
        setIsTyping(false);
      }, 3000);
    }
  };

  const handleLeaveRoom = () => {
    socketService.leaveRoom(roomId, username);
    setConnected(false);
    setMessages([]);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      {/* Chat Area */}
      <div className="lg:col-span-3">
        <Card className="flex flex-col h-[600px] shadow-xl">
          <CardHeader className="border-b">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5 text-primary" />
                <div>
                  <CardTitle>Community Chat</CardTitle>
                  <CardDescription>
                    Real-time discussion about asteroids and discoveries
                  </CardDescription>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className={`h-3 w-3 rounded-full ${
                    connected ? 'bg-green-500' : 'bg-red-500'
                  }`}
                />
                <span className="text-sm text-muted-foreground">
                  {connected ? 'Connected' : 'Offline'}
                </span>
              </div>
            </div>
          </CardHeader>

          {/* Messages Area */}
          <CardContent className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.length === 0 ? (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                <div className="text-center">
                  <MessageCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No messages yet. Start the conversation!</p>
                </div>
              </div>
            ) : (
              <>
                {messages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex ${
                      msg.username === username ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    <div
                      className={`max-w-xs px-4 py-2 rounded-lg ${
                        msg.username === username
                          ? 'bg-primary text-primary-foreground'
                          : msg.username === 'System'
                          ? 'bg-muted text-muted-foreground italic'
                          : 'bg-muted'
                      }`}
                    >
                      {msg.username !== username && msg.username !== 'System' && (
                        <p className="text-xs font-semibold opacity-70 mb-1">
                          {msg.username}
                        </p>
                      )}
                      <p className="text-sm">{msg.message}</p>
                      <p className="text-xs opacity-70 mt-1">
                        {new Date(msg.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>
                ))}

                {/* Typing Indicator */}
                {typingUsers.size > 0 && (
                  <div className="flex gap-1 items-center text-xs text-muted-foreground">
                    <span>
                      {Array.from(typingUsers).slice(0, 2).join(', ')}
                      {typingUsers.size > 2 && ` +${typingUsers.size - 2}`} typing
                    </span>
                    <div className="flex gap-1">
                      <span className="animate-bounce">•</span>
                      <span className="animate-bounce" style={{ animationDelay: '0.1s' }}>
                        •
                      </span>
                      <span className="animate-bounce" style={{ animationDelay: '0.2s' }}>
                        •
                      </span>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </>
            )}
          </CardContent>

          {/* Input Area */}
          <div className="border-t p-4">
            <form onSubmit={handleSendMessage} className="flex gap-2">
              <Input
                placeholder="Type a message..."
                value={inputMessage}
                onChange={handleInputChange}
                disabled={!connected}
                className="flex-1"
              />
              <Button
                type="submit"
                disabled={!connected || !inputMessage.trim()}
                size="icon"
              >
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </Card>
      </div>

      {/* Sidebar - Room Info */}
      <div>
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Room Info
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Online Users</p>
              <p className="text-2xl font-bold text-primary">{onlineUsers}</p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">Your Username</p>
              <p className="font-semibold text-foreground break-words">{username}</p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">Room</p>
              <p className="font-mono text-xs bg-muted p-2 rounded break-words">
                {roomId}
              </p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground mb-2">Messages</p>
              <p className="text-3xl font-bold text-primary">{messages.length}</p>
            </div>

            <Button
              variant="outline"
              className="w-full"
              onClick={handleLeaveRoom}
            >
              <LogOut className="h-4 w-4 mr-2" />
              Leave Room
            </Button>

            {/* Features List */}
            <div className="pt-4 border-t">
              <p className="text-xs font-semibold text-muted-foreground mb-2">
                REAL-TIME FEATURES
              </p>
              <ul className="space-y-1 text-xs">
                <li className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-green-500" />
                  Live messaging
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-blue-500" />
                  Typing indicators
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-purple-500" />
                  User presence
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  Message history
                </li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../lib/auth';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport, type UIMessage } from 'ai';
import AppShell from '../components/AppShell';
import PageLoading from '../components/PageLoading';
import { ResolveLogo } from '../components/ResolveLogo';
import styles from './agent.module.css';

const STATUSES = [
  'Thinking',
  'Reading complaints',
  'Looking for patterns',
  'Writing a response',
];

const SUGGESTION_CHIPS = [
  'What are the latest problems?',
  'Show overdue complaints',
  'Suggest resolutions',
  'Summarize feedback trends',
];

export default function AgentPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const gradientId = useId();
  const [input, setInput] = useState('');
  const [statusIndex, setStatusIndex] = useState(0);

  const { messages, sendMessage, setMessages, status, error, clearError } = useChat<UIMessage>({
    transport: new DefaultChatTransport({
      api: '/api/agent',
      headers: (): Record<string, string> => {
        const token = localStorage.getItem('auth_token');
        return token ? { Authorization: `Bearer ${token}` } : {};
      },
    }),
  });

  const busy = status === 'submitted' || status === 'streaming';
  const chatting = messages.length > 0;

  // Check if the assistant has already started streaming text for the latest turn
  const lastMessage = messages[messages.length - 1];
  const lastAssistantHasText =
    lastMessage?.role === 'assistant' &&
    lastMessage.parts.some((part) => part.type === 'text' && part.text.length > 0);
  const showThinking = busy && !lastAssistantHasText;

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }

    if (user && user.role !== 'staff' && user.role !== 'admin') {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (!showThinking) return;
    const timer = setInterval(() => {
      setStatusIndex((prev) => (prev + 1) % STATUSES.length);
    }, 1800);
    return () => clearInterval(timer);
  }, [showThinking]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages, showThinking, error]);

  useEffect(() => {
    if (!loading && user) {
      textareaRef.current?.focus();
    }
  }, [loading, user]);

  const resizeTextarea = (el: HTMLTextAreaElement | null) => {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
    el.style.overflowY = el.scrollHeight > 200 ? 'auto' : 'hidden';
  };

  const handleSend = (rawText?: string) => {
    const text = (rawText ?? input).trim();
    if (!text || busy) return;

    if (error) {
      clearError();
    }
    setStatusIndex(0);
    sendMessage({ text });
    setInput('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.overflowY = 'hidden';
      textareaRef.current.focus();
    }
  };

  const handleNewChat = () => {
    if (error) {
      clearError();
    }
    setMessages([]);
    setInput('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.overflowY = 'hidden';
      textareaRef.current.focus();
    }
  };

  if (loading) {
    return <PageLoading />;
  }

  if (!user) {
    return null;
  }

  return (
    <AppShell mobileTitle="AI Agent">
      <main className={`${styles.agentRoot} ${chatting ? styles.chatting : ''}`}>
        <header className={styles.topbar}>
          <div className={styles.brand}><ResolveLogo size={22} fontSize={20} /></div>
          <button className={styles.newChat} type="button" onClick={handleNewChat}>
            New chat
          </button>
        </header>

        <div className={styles.scroll} ref={scrollRef}>
          <div className={styles.column}>
            <section className={styles.welcome}>
              <h1>Hello</h1>
              <p>Ask about complaints, suggestions, or feedback</p>
            </section>

            <section className={styles.messages} aria-live="polite">
              {messages.map((message) => {
                const text = message.parts
                  .filter((part): part is { type: 'text'; text: string } => part.type === 'text')
                  .map((part) => part.text)
                  .join('');

                if (message.role === 'assistant' && !text) {
                  return null;
                }

                return (
                  <div
                    key={message.id}
                    className={`${styles.msg} ${message.role === 'user' ? styles.msgUser : styles.msgAgent}`}
                  >
                    <div className={styles.msgBody}>{text}</div>
                  </div>
                );
              })}

              {showThinking && (
                <div className={`${styles.msg} ${styles.msgAgent}`} role="status">
                  <div className={styles.msgBody}>
                    <div className={styles.thinking}>
                      <svg className={styles.loader} viewBox="0 0 32 32" fill="none" aria-hidden="true">
                        <defs>
                          <linearGradient id={gradientId} x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
                            <stop offset="0" stopColor="#4f8df5" />
                            <stop offset=".5" stopColor="#9b72cb" />
                            <stop offset="1" stopColor="#d96570" />
                          </linearGradient>
                        </defs>
                        <circle cx="16" cy="16" r="13" stroke="#2f3133" strokeWidth="2" />
                        <g className={styles.orbit}>
                          <circle
                            cx="16"
                            cy="16"
                            r="13"
                            stroke={`url(#${gradientId})`}
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeDasharray="26 56"
                          />
                        </g>
                        <g className={styles.orbit2}>
                          <circle
                            cx="16"
                            cy="16"
                            r="8"
                            stroke={`url(#${gradientId})`}
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeDasharray="14 36"
                            opacity=".8"
                          />
                        </g>
                        <path
                          className={styles.core}
                          fill={`url(#${gradientId})`}
                          d="M16 11 L17.7 14.3 L21 16 L17.7 17.7 L16 21 L14.3 17.7 L11 16 L14.3 14.3 Z"
                        />
                      </svg>
                      <span key={statusIndex} className={styles.statusText}>
                        {STATUSES[statusIndex]}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {error && (
                <div className={`${styles.msg} ${styles.msgAgent}`}>
                  <div className={styles.msgBody}>
                    Could not get a response. Check your connection and try again.
                  </div>
                </div>
              )}
            </section>
          </div>
        </div>

        <div className={styles.composerWrap}>
          <div className={styles.composerInner}>
            <div className={styles.composer}>
              <textarea
                ref={textareaRef}
                rows={1}
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  resizeTextarea(e.target);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Ask about complaints, suggestions, or feedback"
                aria-label="Message"
              />
              <button
                className={styles.send}
                type="button"
                aria-label="Send message"
                disabled={busy || !input.trim()}
                onClick={() => handleSend()}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 19V5" />
                  <path d="M5 12l7-7 7 7" />
                </svg>
              </button>
            </div>

            <div className={styles.chips}>
              {SUGGESTION_CHIPS.map((label) => (
                <button
                  key={label}
                  className={styles.chip}
                  type="button"
                  onClick={() => handleSend(label)}
                >
                  {label}
                </button>
              ))}
            </div>

            <p className={styles.hint}>Press Enter to send, Shift+Enter for new line</p>
          </div>
        </div>
      </main>
    </AppShell>
  );
}

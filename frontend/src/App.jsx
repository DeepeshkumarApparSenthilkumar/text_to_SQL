import React, { useState, useRef, useEffect } from 'react';
import { Send, Database, Bot, User, Sparkles, Code, Table, Brain, Loader2, Copy, Check, Trash2, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

// Utility
function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// Typing Animation Component
const TypingIndicator = () => (
  <div className="flex items-center gap-1 px-4 py-3">
    <motion.div
      className="w-2 h-2 bg-blue-400 rounded-full"
      animate={{ scale: [1, 1.2, 1] }}
      transition={{ repeat: Infinity, duration: 0.6, delay: 0 }}
    />
    <motion.div
      className="w-2 h-2 bg-blue-400 rounded-full"
      animate={{ scale: [1, 1.2, 1] }}
      transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }}
    />
    <motion.div
      className="w-2 h-2 bg-blue-400 rounded-full"
      animate={{ scale: [1, 1.2, 1] }}
      transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }}
    />
  </div>
);

// Code Block with Copy
const CodeBlock = ({ code, language = "sql" }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative group rounded-xl overflow-hidden bg-[#0d1117] border border-zinc-800">
      <div className="flex items-center justify-between px-4 py-2 bg-zinc-900/50 border-b border-zinc-800">
        <span className="text-xs font-mono text-zinc-500">{language}</span>
        <button
          onClick={handleCopy}
          className="p-1.5 rounded-md hover:bg-zinc-800 transition text-zinc-500 hover:text-zinc-300"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto">
        <code className="text-sm font-mono text-blue-300">{code}</code>
      </pre>
    </div>
  );
};

// Data Table Component
const DataTable = ({ data }) => {
  if (!data || !Array.isArray(data) || data.length === 0) {
    return (
      <div className="text-center py-8 text-zinc-500">
        <Table className="w-8 h-8 mx-auto mb-2 opacity-50" />
        <p>No data to display</p>
      </div>
    );
  }

  const columns = Object.keys(data[0]);

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-800">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-zinc-900/80">
              {columns.map((col) => (
                <th key={col} className="px-4 py-3 text-left text-xs font-semibold text-zinc-400 uppercase tracking-wider border-b border-zinc-800">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/50">
            {data.slice(0, 10).map((row, i) => (
              <motion.tr
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="hover:bg-zinc-800/30 transition"
              >
                {columns.map((col) => (
                  <td key={col} className="px-4 py-3 text-zinc-300 whitespace-nowrap">
                    {row[col]?.toString() || '-'}
                  </td>
                ))}
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
      {data.length > 10 && (
        <div className="px-4 py-2 bg-zinc-900/50 text-center text-xs text-zinc-500 border-t border-zinc-800">
          Showing 10 of {data.length} rows
        </div>
      )}
    </div>
  );
};

// Chat Message Component
const ChatMessage = ({ message, isLast }) => {
  const isUser = message.role === 'user';
  const [showDetails, setShowDetails] = useState(isLast && !isUser);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("flex gap-3", isUser ? "flex-row-reverse" : "")}
    >
      {/* Avatar */}
      <div className={cn(
        "w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-lg",
        isUser
          ? "bg-gradient-to-br from-violet-500 to-purple-600"
          : "bg-gradient-to-br from-blue-500 to-cyan-500"
      )}>
        {isUser ? <User className="w-5 h-5 text-white" /> : <Bot className="w-5 h-5 text-white" />}
      </div>

      {/* Message Content */}
      <div className={cn("flex-1 max-w-[85%]", isUser ? "flex flex-col items-end" : "")}>
        {/* Main Message Bubble */}
        <div className={cn(
          "rounded-2xl px-4 py-3 shadow-sm",
          isUser
            ? "bg-gradient-to-br from-violet-600 to-purple-700 text-white rounded-tr-sm"
            : "bg-zinc-800/80 text-zinc-100 rounded-tl-sm border border-zinc-700/50"
        )}>
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
        </div>

        {/* Agent Details (SQL, Data, Thinking) */}
        {!isUser && message.details && (
          <div className="mt-3 space-y-3 w-full">
            {/* Thinking Toggle */}
            {message.details.thought_process && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-zinc-900/50 rounded-xl border border-zinc-800 overflow-hidden"
              >
                <button
                  onClick={() => setShowDetails(!showDetails)}
                  className="w-full flex items-center gap-2 px-4 py-2.5 text-left hover:bg-zinc-800/50 transition"
                >
                  <Brain className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-medium text-zinc-400">Reasoning & Query</span>
                  <motion.span
                    animate={{ rotate: showDetails ? 180 : 0 }}
                    className="ml-auto text-zinc-600"
                  >
                    ▼
                  </motion.span>
                </button>

                <AnimatePresence>
                  {showDetails && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="p-4 border-t border-zinc-800 space-y-4">
                        {/* Thought Process */}
                        <div>
                          <h4 className="text-xs font-semibold text-amber-400/80 mb-2 flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5" />
                            Chain of Thought
                          </h4>
                          <p className="text-xs text-zinc-400 leading-relaxed bg-zinc-900/50 rounded-lg p-3 border border-zinc-800/50">
                            {message.details.thought_process}
                          </p>
                        </div>

                        {/* SQL Query */}
                        {message.details.sql_query && !message.details.sql_query.startsWith("--") && (
                          <div>
                            <h4 className="text-xs font-semibold text-blue-400/80 mb-2 flex items-center gap-1.5">
                              <Code className="w-3.5 h-3.5" />
                              Generated SQL
                            </h4>
                            <CodeBlock code={message.details.sql_query} />
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}

            {/* Data Results */}
            {message.details.results && Array.isArray(message.details.results) && message.details.results.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <h4 className="text-xs font-semibold text-green-400/80 mb-2 flex items-center gap-1.5 px-1">
                  <Table className="w-3.5 h-3.5" />
                  Results ({message.details.results.length} rows)
                </h4>
                <DataTable data={message.details.results} />
              </motion.div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
};

// Suggestion Chips
const suggestions = [
  "Show me all students",
  "Which students have GPA above 3.5?",
  "List all courses",
  "Count students by department",
  "Show top 5 students by GPA"
];

// Main App
export default function App() {
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Focus input on load
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = async (e) => {
    e?.preventDefault();
    const trimmedQuery = query.trim();
    if (!trimmedQuery || isLoading) return;

    // Add user message
    const userMessage = { role: 'user', content: trimmedQuery };
    setMessages(prev => [...prev, userMessage]);
    setQuery("");
    setIsLoading(true);

    try {
      const response = await fetch('http://localhost:8003/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: trimmedQuery })
      });

      const data = await response.json();

      const agentMessage = {
        role: 'agent',
        content: data.summary || "Query completed.",
        details: data
      };

      setMessages(prev => [...prev, agentMessage]);
    } catch (error) {
      setMessages(prev => [...prev, {
        role: 'agent',
        content: "Sorry, I couldn't connect to the server. Please make sure the backend is running.",
        isError: true
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestion = (suggestion) => {
    setQuery(suggestion);
    setTimeout(() => handleSubmit(), 100);
  };

  const clearChat = () => {
    setMessages([]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-950 via-zinc-900 to-zinc-950 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-zinc-950/80 border-b border-zinc-800/50">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-500/25">
              <Database className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg text-white">SQL Assistant</h1>
              <p className="text-xs text-zinc-500 flex items-center gap-1">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                Powered by Ollama (Local LLM)
              </p>
            </div>
          </div>

          {messages.length > 0 && (
            <button
              onClick={clearChat}
              className="p-2 rounded-lg hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 transition"
              title="Clear chat"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          )}
        </div>
      </header>

      {/* Chat Container */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-4 py-6">
          {messages.length === 0 ? (
            // Empty State
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center min-h-[60vh] text-center"
            >
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center mb-6 border border-blue-500/30">
                <MessageSquare className="w-10 h-10 text-blue-400" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Ask me anything about your data</h2>
              <p className="text-zinc-500 mb-8 max-w-md">
                I'll translate your questions into SQL queries and show you the results in real-time.
              </p>

              {/* Suggestion Chips */}
              <div className="flex flex-wrap gap-2 justify-center max-w-lg">
                {suggestions.map((suggestion) => (
                  <motion.button
                    key={suggestion}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleSuggestion(suggestion)}
                    className="px-4 py-2 bg-zinc-800/50 hover:bg-zinc-800 border border-zinc-700/50 rounded-full text-sm text-zinc-300 transition"
                  >
                    {suggestion}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          ) : (
            // Messages List
            <div className="space-y-6">
              {messages.map((message, index) => (
                <ChatMessage
                  key={index}
                  message={message}
                  isLast={index === messages.length - 1}
                />
              ))}

              {/* Loading Indicator */}
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-3"
                >
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg">
                    <Loader2 className="w-5 h-5 text-white animate-spin" />
                  </div>
                  <div className="bg-zinc-800/80 rounded-2xl rounded-tl-sm border border-zinc-700/50">
                    <TypingIndicator />
                  </div>
                </motion.div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
      </main>

      {/* Input Area */}
      <footer className="sticky bottom-0 bg-gradient-to-t from-zinc-950 via-zinc-950 to-transparent pt-6 pb-4">
        <div className="max-w-4xl mx-auto px-4">
          <form onSubmit={handleSubmit} className="relative">
            <div className="relative flex items-center bg-zinc-800/50 backdrop-blur-sm rounded-2xl border border-zinc-700/50 focus-within:border-blue-500/50 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all shadow-lg">
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask a question about your database..."
                className="flex-1 bg-transparent px-5 py-4 text-white placeholder-zinc-500 focus:outline-none text-sm"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={isLoading || !query.trim()}
                className={cn(
                  "m-2 p-3 rounded-xl transition-all",
                  query.trim() && !isLoading
                    ? "bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40"
                    : "bg-zinc-700 text-zinc-500"
                )}
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </button>
            </div>
          </form>
          <p className="text-center text-xs text-zinc-600 mt-3">
            Running locally with Ollama • No rate limits • Your data stays private
          </p>
        </div>
      </footer>
    </div>
  );
}

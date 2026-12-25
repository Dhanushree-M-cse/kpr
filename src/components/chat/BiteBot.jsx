import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/useApp';
import { calculateQueueMetrics } from '../../utils/queuePredictor';
import { MessageCircle, X, Send, Trash2 } from 'lucide-react';

function createChatMessage(sender, text) {
  return {
    id: `${sender}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    sender,
    text,
    timestamp: new Date().toISOString()
  };
}

function createWelcomeMessage() {
  return {
    id: 'msg-welcome',
    sender: 'bot',
    text: 'Hi! Ask me about the current wait time, your order status, menu prices, or quick snacks.',
    timestamp: new Date().toISOString()
  };
}

function renderFormattedText(text) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export default function BiteBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(() => [createWelcomeMessage()]);
  const [inputQuery, setInputQuery] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const messagesEndRef = useRef(null);
  const timerRef = useRef(null);

  const { orders, activeOrder, kitchenSlots, menuItems, cart } = useApp();
  const metrics = calculateQueueMetrics(orders, activeOrder?.id, kitchenSlots);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, isOpen]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const generateBotResponse = (userText) => {
    const text = userText.toLowerCase();

    const matchedDish = menuItems.find((item) => {
      const baseName = item.name.toLowerCase().split('(')[0].trim();
      return text.includes(baseName) && baseName.length >= 3;
    });
    if (matchedDish) {
      const statusText = matchedDish.available === false ? '**sold out** right now' : 'available';
      return `**${matchedDish.name}** is **₹${matchedDish.price}** (${matchedDish.prepTimeMinutes} min prep) and is ${statusText}.\n${matchedDish.description}`;
    }

    if (
      text.includes('queue') ||
      text.includes('wait') ||
      text.includes('time') ||
      text.includes('how long') ||
      text.includes('busy')
    ) {
      return `There are **${metrics.activeQueueCount} active orders** right now. Estimated wait is **~${metrics.estimatedWaitMinutes} mins** (${metrics.rushStatus}).`;
    }

    if (
      text.includes('status') ||
      text.includes('my order') ||
      text.includes('track') ||
      text.includes('ready')
    ) {
      if (!activeOrder) {
        return `You don't have an active order yet. Place one from the Menu tab to get your token.`;
      }
      const posInfo =
        metrics.queuePosition > 0 ? ` Position: **#${metrics.queuePosition}**.` : '';
      return `Order **${activeOrder.tokenNumber}** is **${activeOrder.status.toUpperCase()}**.${posInfo} Est. wait: **~${metrics.estimatedWaitMinutes} mins**.`;
    }

    if (text.includes('cart')) {
      if (cart.length === 0) {
        return `Your cart is empty. Browse the menu to add items.`;
      }
      const total = cart.reduce((s, i) => s + i.price * i.quantity, 0);
      return `Your cart has **₹${total}** worth of items:\n${cart
        .map((i) => `• ${i.quantity} × ${i.name}`)
        .join('\n')}`;
    }

    if (text.includes('fast') || text.includes('quick')) {
      const quickItems = menuItems
        .filter((i) => i.available !== false && i.prepTimeMinutes <= 5)
        .sort((a, b) => a.prepTimeMinutes - b.prepTimeMinutes);
      return `Fastest dishes right now:\n${quickItems
        .map((d) => `• ${d.name} — ₹${d.price} (${d.prepTimeMinutes} min)`)
        .join('\n')}`;
    }

    if (
      text.includes('under') ||
      text.includes('cheap') ||
      text.includes('budget') ||
      text.includes('50')
    ) {
      const budgetDishes = menuItems.filter((i) => i.available !== false && i.price <= 50);
      return `Items under **₹50**:\n${budgetDishes
        .map((d) => `• ${d.name} — ₹${d.price}`)
        .join('\n')}`;
    }

    if (text.includes('pay') || text.includes('upi') || text.includes('card') || text.includes('cash')) {
      return `Online orders support **UPI**, **Campus Card**, and **Pay at Counter**.`;
    }

    return `I can help with wait times (~${metrics.estimatedWaitMinutes} min), your order status, menu prices, and quick options under ₹50.`;
  };

  const handleSendMessage = (textToSend) => {
    const messageText = (textToSend ?? inputQuery).trim();
    if (!messageText) return;

    setMessages((prev) => [...prev, createChatMessage('user', messageText)]);
    setInputQuery('');
    setIsTyping(true);

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      const reply = generateBotResponse(messageText);
      setMessages((prev) => [...prev, createChatMessage('bot', reply)]);
      setIsTyping(false);
    }, 300);
  };

  const handleClearChat = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsTyping(false);
    setMessages([createWelcomeMessage()]);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="fixed bottom-20 md:bottom-6 right-5 z-40 flex items-center gap-2 px-4 py-3 bg-[#163A2E] hover:bg-[#1E4D3D] text-white rounded-full shadow-lg transition-colors text-sm font-semibold"
        aria-label="Toggle canteen assistant"
      >
        {isOpen ? <X className="w-5 h-5" /> : <MessageCircle className="w-5 h-5" />}
        <span className="hidden sm:inline">{isOpen ? 'Close' : 'Help'}</span>
      </button>

      {isOpen && (
        <div className="fixed bottom-36 md:bottom-20 right-4 sm:right-5 z-40 w-[92vw] max-w-sm bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col h-[440px] animate-slide-up">
          <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between bg-white">
            <div>
              <h3 className="font-bold text-sm text-slate-900">Canteen Assistant</h3>
              <p className="text-xs text-slate-500">Quick answers & wait times</p>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleClearChat}
                aria-label="Clear chat"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="px-3 py-2 bg-slate-50 border-b border-slate-100 flex gap-1.5 overflow-x-auto scrollbar-none">
            {[
              { label: 'Wait time', query: 'How long is the queue?' },
              { label: 'My order', query: 'What is my order status?' },
              { label: 'Under ₹50', query: 'Show dishes under 50' },
              { label: 'Fastest', query: 'What is the fastest food?' }
            ].map((chip) => (
              <button
                type="button"
                key={chip.label}
                onClick={() => handleSendMessage(chip.query)}
                className="px-3 py-1 bg-white hover:bg-slate-100 text-slate-700 rounded-full text-xs font-medium border border-slate-200 whitespace-nowrap"
              >
                {chip.label}
              </button>
            ))}
          </div>

          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#F6F7F4]/60 text-sm">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-[#163A2E] text-white rounded-br-sm'
                      : 'bg-white text-slate-700 rounded-bl-sm border border-slate-200 whitespace-pre-line'
                  }`}
                >
                  {msg.sender === 'bot' ? renderFormattedText(msg.text) : msg.text}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="px-3.5 py-2 rounded-2xl bg-white border border-slate-200 text-slate-400 text-xs">
                  Typing...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 bg-white border-t border-slate-100 flex items-center gap-2"
          >
            <input
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              placeholder="Ask a question..."
              className="flex-1 px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#163A2E]/20 focus:border-[#163A2E]"
            />
            <button
              type="submit"
              disabled={!inputQuery.trim()}
              aria-label="Send message"
              className="p-2.5 bg-[#163A2E] text-white rounded-xl hover:bg-[#1E4D3D] disabled:opacity-40"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}

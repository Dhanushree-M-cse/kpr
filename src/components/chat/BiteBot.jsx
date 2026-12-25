import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/useApp';
import { calculateQueueMetrics } from '../../utils/queuePredictor';
import { Bot, X, Send, Trash2 } from 'lucide-react';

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
    text: 'Hi there! I am BiteBot, your Smart Canteen Assistant. Ask me about live queue ETA, your order status, menu prices, or how shared tokens work!',
    timestamp: new Date().toISOString()
  };
}

/**
 * Safely renders **bold** spans without raw markdown asterisks or HTML injection.
 */
function renderFormattedText(text) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-bold text-[#14251F]">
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

    // Check specific menu item lookup first
    const matchedDish = menuItems.find((item) => {
      const baseName = item.name.toLowerCase().split('(')[0].trim();
      return text.includes(baseName) && baseName.length >= 3;
    });
    if (matchedDish) {
      const statusText = matchedDish.available === false ? '**Sold Out** right now' : 'available now';
      return `**${matchedDish.name}** is **₹${matchedDish.price}** (${matchedDish.prepTimeMinutes} mins prep) and is ${statusText}.\n${matchedDish.description}`;
    }

    if (
      text.includes('queue') ||
      text.includes('wait') ||
      text.includes('time') ||
      text.includes('how long') ||
      text.includes('rush') ||
      text.includes('busy')
    ) {
      return `Right now there are **${metrics.activeQueueCount} active orders** in the shared queue (Online: ${metrics.onlineActiveCount}, Walk-in: ${metrics.walkInActiveCount}). Estimated wait is **~${metrics.estimatedWaitMinutes} mins** with **${metrics.activeSlots} prep slots**. Traffic: **${metrics.rushStatus}**.`;
    }

    if (
      text.includes('token') ||
      text.includes('sequence') ||
      text.includes('how it works') ||
      text.includes('walk-in') ||
      text.includes('walk in')
    ) {
      return `QueueBite runs on **One Canteen. One Queue. One Token System.** Both online app orders and physical counter walk-in orders share one sequential token counter (e.g. QB-030, QB-031) and execute FIFO in one kitchen queue.`;
    }

    if (
      text.includes('status') ||
      text.includes('my order') ||
      text.includes('track') ||
      text.includes('ready')
    ) {
      if (metrics.readyTokens.length > 0 && !activeOrder) {
        return `Tokens currently ready at Counter 1: **${metrics.readyTokens.join(', ')}**. Place an order from the menu to get your own token!`;
      }
      if (!activeOrder) {
        return `You don't have an active order selected right now. Browse the menu to place an order and get your live token!`;
      }
      const posInfo =
        metrics.queuePosition > 0 ? ` Queue position: **#${metrics.queuePosition}**.` : '';
      return `Your active token is **${activeOrder.tokenNumber}** (${activeOrder.source === 'walk-in' ? 'Walk-in' : 'Online'}). Status: **${activeOrder.status.toUpperCase()}**.${posInfo} Est. wait: **~${metrics.estimatedWaitMinutes} mins**.`;
    }

    if (text.includes('cart')) {
      if (cart.length === 0) {
        return `Your cart is currently empty. Ask me for recommendations under ₹50 or fastest snacks!`;
      }
      const total = cart.reduce((s, i) => s + i.price * i.quantity, 0);
      const list = cart.map((i) => `• ${i.quantity}x ${i.name} (₹${i.price * i.quantity})`).join('\n');
      return `Here's what's in your cart (**₹${total}** total):\n${list}`;
    }

    if (text.includes('fast') || text.includes('quick')) {
      const quickItems = menuItems
        .filter((i) => i.available !== false && i.prepTimeMinutes <= 5)
        .sort((a, b) => a.prepTimeMinutes - b.prepTimeMinutes);
      return `Fastest available dishes (5 mins or less):\n${quickItems
        .map((d) => `• ${d.name} — ₹${d.price} (${d.prepTimeMinutes}m)`)
        .join('\n')}`;
    }

    if (
      text.includes('under') ||
      text.includes('cheap') ||
      text.includes('budget') ||
      text.includes('50') ||
      text.includes('recommend')
    ) {
      const budgetDishes = menuItems.filter((i) => i.available !== false && i.price <= 50);
      const dishList = budgetDishes.map((d) => `• ${d.name} (₹${d.price})`).join('\n');
      return `Top available dishes under **₹50**:\n${dishList}`;
    }

    if (text.includes('sold out') || text.includes('unavailable') || text.includes('available')) {
      const soldOut = menuItems.filter((i) => i.available === false);
      if (soldOut.length === 0) {
        return `Every single menu item (**${menuItems.length} dishes**) is currently in stock and ready to order!`;
      }
      return `Currently **Sold Out**: ${soldOut.map((i) => i.name).join(', ')}. Everything else is available!`;
    }

    if (text.includes('pay') || text.includes('upi') || text.includes('card') || text.includes('cash')) {
      return `Online orders support **UPI Instant**, **Campus Card**, and **Pay at Counter**. Physical counter walk-ins support **Cash** and **UPI**.`;
    }

    if (text.includes('veg') || text.includes('vegetarian')) {
      return `100% of our **${menuItems.length} canteen menu items** are fresh vegetarian dishes, from Masala Dosa (₹50) and Veg Meals (₹80) to Paneer Roll (₹65) and Filter Coffee (₹20).`;
    }

    if (text.includes('hi') || text.includes('hello') || text.includes('hey')) {
      return `Hello! Ready for a great break? Ask me about live queue ETA (~${metrics.estimatedWaitMinutes} mins right now), fastest dishes, budget picks, or your token status!`;
    }

    return `I can help with live queue estimates (**~${metrics.estimatedWaitMinutes} mins** right now), specific dish prices, fastest snacks, payment options, cart summary, or shared token info. What would you like to know?`;
  };

  const handleSendMessage = (textToSend) => {
    const messageText = (textToSend ?? inputQuery).trim();
    if (!messageText) return;

    const userMsg = createChatMessage('user', messageText);

    setMessages((prev) => [...prev, userMsg]);
    setInputQuery('');
    setIsTyping(true);

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      const replyText = generateBotResponse(messageText);
      const botMsg = createChatMessage('bot', replyText);
      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, 350);
  };

  const handleClearChat = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsTyping(false);
    setMessages([createWelcomeMessage()]);
  };

  return (
    <>
      {/* Floating Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="fixed bottom-20 md:bottom-6 right-5 z-50 p-3 bg-[#14251F] text-[#C8F169] rounded-full shadow-2xl hover:scale-110 active:scale-95 transition-all duration-300 border-2 border-[#C8F169]/50"
        title="Ask BiteBot AI Assistant"
        aria-label="Toggle BiteBot AI Assistant"
      >
        <div className="relative">
          {isOpen ? <X className="w-6 h-6" /> : <Bot className="w-7 h-7" />}
          {!isOpen && (
            <>
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-[#FF6B4A] rounded-full animate-ping" />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-[#FF6B4A] rounded-full" />
            </>
          )}
        </div>
      </button>

      {/* Floating Chat Drawer Window */}
      {isOpen && (
        <div className="fixed bottom-36 md:bottom-22 right-4 md:right-6 z-50 w-[92vw] max-w-sm bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col h-[480px] animate-slide-up">
          {/* Header */}
          <div className="p-4 bg-[#14251F] text-white flex items-center justify-between border-b border-emerald-950">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-[#C8F169] text-[#14251F] flex items-center justify-center font-bold">
                <Bot className="w-5 h-5 text-[#14251F]" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-white flex items-center gap-1.5">
                  BiteBot AI
                  <span className="px-1.5 py-0.5 bg-[#FF6B4A] text-white text-[9px] leading-none font-black rounded-full">
                    LIVE
                  </span>
                </h3>
                <p className="text-[10px] text-emerald-300">Smart Canteen Assistant</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleClearChat}
                title="Clear chat"
                aria-label="Clear chat"
                className="p-1.5 rounded-full text-emerald-200 hover:text-white hover:bg-emerald-900 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close BiteBot"
                className="p-1.5 rounded-full text-emerald-200 hover:text-white hover:bg-emerald-900 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Quick Preset Chip Buttons */}
          <div className="p-2.5 bg-[#F7F8F5] border-b border-slate-200 flex gap-1.5 overflow-x-auto scrollbar-none">
            {[
              { label: 'Queue ETA', query: 'How long is the queue?' },
              { label: 'My Order', query: 'What is my order status?' },
              { label: 'Under ₹50', query: 'Recommend dishes under 50' },
              { label: 'Fastest', query: 'What is the fastest food?' },
              { label: 'Shared Tokens', query: 'How do token numbers work?' }
            ].map((chip) => (
              <button
                type="button"
                key={chip.label}
                onClick={() => handleSendMessage(chip.query)}
                className="px-2.5 py-1 bg-white hover:bg-slate-100 text-slate-700 rounded-full text-[10px] font-bold border border-slate-200 whitespace-nowrap transition-colors"
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* Chat Messages Body */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#F7F8F5]/50 text-xs">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] p-3 rounded-2xl leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-[#14251F] text-white rounded-br-none shadow-xs'
                      : 'bg-white text-slate-700 rounded-bl-none border border-slate-200/80 shadow-xs whitespace-pre-line'
                  }`}
                >
                  {msg.sender === 'bot' ? renderFormattedText(msg.text) : msg.text}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="px-4 py-2.5 rounded-2xl rounded-bl-none bg-white border border-slate-200 text-slate-400 text-xs font-medium animate-pulse">
                  BiteBot is thinking...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Footer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <input
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              placeholder="Ask BiteBot a question..."
              className="flex-1 px-3.5 py-2 text-xs bg-[#F7F8F5] border border-slate-200 rounded-xl focus:ring-2 focus:ring-[#14251F]/20 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!inputQuery.trim()}
              aria-label="Send message"
              className="p-2 bg-[#14251F] text-[#C8F169] rounded-xl hover:bg-[#14251F]/90 disabled:opacity-40 transition-all shadow-xs"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}

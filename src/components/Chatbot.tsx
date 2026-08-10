import { useState } from 'react';
import { MessageSquare, X, Send, ChevronRight } from 'lucide-react';

type Message = {
  id: string;
  sender: 'bot' | 'user';
  text: string;
};

const HELP_COMMANDS = [
  { label: 'Shipping Rates', response: 'We offer standard shipping ($5.99) and expedited ($14.99). Free shipping on orders over $150.' },
  { label: 'Return Policy', response: 'You can return any unused item within 30 days for a full refund.' },
  { label: 'Warranty Info', response: 'All hardware comes with a 1-year manufacturer warranty. Keyboards have a 2-year guarantee on switches.' },
  { label: 'Track Order', response: 'Please check the Orders tab in your dashboard for real-time status updates.' },
  { label: 'Payment Methods', response: 'We accept Visa, MasterCard, Amex, PayPal, and Crypto (BTC/ETH).' },
  { label: 'Support Contact', response: 'You can reach us at support@esportscore.com or call 1-800-ESPORTS.' },
];

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', sender: 'bot', text: 'Hi there! How can I help you today?' }
  ]);
  const [input, setInput] = useState('');

  const appendMessage = (text: string, sender: 'bot' | 'user') => {
    setMessages(prev => [...prev, { id: Math.random().toString(), sender, text }]);
  };

  const handleCommand = (command: typeof HELP_COMMANDS[0]) => {
    appendMessage(command.label, 'user');
    setTimeout(() => {
      appendMessage(command.response, 'bot');
    }, 500);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    
    appendMessage(input, 'user');
    setInput('');
    
    // Simulate generic response for unhandled text
    setTimeout(() => {
      appendMessage("I'm a simple bot. Please select from the available quick options above, or contact support directly.", 'bot');
    }, 1000);
  };

  return (
    <>
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 w-14 h-14 bg-indigo-600 rounded-full flex items-center justify-center shadow-lg shadow-indigo-600/30 hover:bg-indigo-500 transition-all z-50 animate-bounce hover:animate-none"
        >
          <MessageSquare className="w-6 h-6 text-white" />
        </button>
      )}

      {isOpen && (
        <div className="fixed bottom-6 right-6 w-80 sm:w-96 bg-[#0a0c10] border border-white/10 rounded-2xl shadow-2xl flex flex-col z-50 overflow-hidden animate-in slide-in-from-bottom-5">
          <div className="bg-indigo-600 p-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-white" />
              <span className="font-bold text-white">Support Bot</span>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              className="text-white/80 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 max-h-[400px] min-h-[300px] overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-[#11131a] to-[#0a0c10]">
            {messages.map(msg => (
              <div 
                key={msg.id} 
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div 
                  className={`max-w-[80%] p-3 rounded-2xl text-sm ${
                    msg.sender === 'user' 
                      ? 'bg-indigo-600 text-white rounded-br-none' 
                      : 'bg-white/10 text-white/90 rounded-bl-none border border-white/5'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 bg-white/5 border-t border-white/10">
            <p className="text-xs text-white/40 mb-2 font-medium">Quick Questions:</p>
            <div className="flex flex-wrap gap-2 mb-3">
              {HELP_COMMANDS.map((cmd, idx) => (
                <button
                  key={idx}
                  onClick={() => handleCommand(cmd)}
                  className="flex items-center gap-1 bg-white/5 hover:bg-indigo-600/20 text-indigo-300 border border-indigo-500/20 rounded-full px-3 py-1 text-xs transition-colors"
                >
                  {cmd.label} <ChevronRight className="w-3 h-3" />
                </button>
              ))}
            </div>
            
            <form onSubmit={handleSubmit} className="relative">
              <input
                type="text"
                placeholder="Type a message..."
                value={input}
                onChange={e => setInput(e.target.value)}
                className="w-full bg-black/50 border border-white/10 rounded-xl py-2 pl-4 pr-10 focus:outline-none focus:border-indigo-500/50 transition-all text-sm text-white"
              />
              <button 
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-indigo-400 hover:text-indigo-300 p-1"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

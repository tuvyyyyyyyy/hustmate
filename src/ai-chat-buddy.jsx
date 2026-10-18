import React, { useState } from 'react';

export default function AIChatBuddy() {
  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState([
    { sender: 'bot', text: 'Hi! I am HUST AI Buddy. How can I help you?' }
  ]);

  const handleSend = async () => {
    if (!inputText.trim() || isLoading) return;

    const userQuestion = inputText.trim();
    setMessages(prev => [...prev, { sender: 'user', text: userQuestion }]);
    setInputText('');
    setIsLoading(true);

    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                role: 'user',
                parts: [{ text: userQuestion }]
              }
            ],
            systemInstruction: {
              parts: [
                {
                  text: 'You are HUST AI Buddy, a friendly student assistant at Hanoi University of Science and Technology (HUST). Help international and local students with procedures, campus life, dorms, and course registration concisely.'
                }
              ]
            }
          })
        }
      );

      const data = await response.json();

      if (data.candidates && data.candidates[0]?.content?.parts?.[0]?.text) {
        const botReply = data.candidates[0].content.parts[0].text;
        setMessages(prev => [...prev, { sender: 'bot', text: botReply }]);
      } else {
        const errorMsg = data.error?.message || 'Sorry, I could not process your question. Please try again!';
        setMessages(prev => [...prev, { sender: 'bot', text: errorMsg }]);
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => [
        ...prev,
        { sender: 'bot', text: 'Error connecting to AI service. Please check your network and API key.' }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end font-sans">
      {isOpen && (
        <div className="w-80 sm:w-96 h-[450px] bg-white border border-gray-200 rounded-2xl shadow-2xl flex flex-col mb-3 overflow-hidden">
          {/* Header */}
          <div className="bg-red-700 text-white p-3.5 font-semibold flex justify-between items-center shadow-sm">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-green-400 rounded-full animate-pulse"></span>
              <span>HUST AI Buddy</span>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              className="text-white hover:text-gray-200 text-base font-bold px-1"
            >
              ✕
            </button>
          </div>

          {/* Vùng hiển thị tin nhắn */}
          <div className="flex-1 p-3 overflow-y-auto space-y-3 bg-gray-50 flex flex-col">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`max-w-[80%] p-2.5 rounded-xl text-sm leading-relaxed whitespace-pre-line ${
                  msg.sender === 'user'
                    ? 'bg-red-700 text-white self-end rounded-br-none shadow-sm'
                    : 'bg-white text-gray-800 border border-gray-200 self-start rounded-bl-none shadow-sm'
                }`}
              >
                {msg.text}
              </div>
            ))}
            {isLoading && (
              <div className="bg-white text-gray-500 border border-gray-200 self-start rounded-xl rounded-bl-none p-2.5 text-xs italic shadow-sm">
                AI Buddy is typing...
              </div>
            )}
          </div>

          {/* Ô nhập câu hỏi */}
          <div className="p-2.5 border-t border-gray-200 bg-white flex gap-2 items-center">
            <input 
              type="text" 
              placeholder="Ask about dorms, scholarships..." 
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 transition disabled:bg-gray-100" 
            />
            <button 
              onClick={handleSend}
              disabled={isLoading}
              className={`bg-red-700 text-white px-3.5 py-2 rounded-lg text-sm font-medium transition ${
                isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-red-800 cursor-pointer'
              }`}
            >
              Send
            </button>
          </div>
        </div>
      )}

      {/* Nút bấm tròn mở chat */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 bg-red-700 text-white rounded-full shadow-lg flex items-center justify-center text-2xl hover:bg-red-800 hover:scale-105 active:scale-95 transition-all cursor-pointer"
      >
        💬
      </button>
    </div>
  );
}
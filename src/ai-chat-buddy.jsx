import { useState } from 'react';
import toast from 'react-hot-toast';

export default function AIChatBuddy() {
  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(null); // 'report' | 'block' | null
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
        toast.error('AI Buddy failed to respond. Please try again!');
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to connect to AI! Please check your network.');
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

  // Handle Confirm Report or Block
  const handleConfirmAction = () => {
    if (showConfirmModal === 'report') {
      toast.success('Report submitted to HUSTMATE support team.');
    } else if (showConfirmModal === 'block') {
      toast.success('User blocked and added to restricted list.');
      setIsOpen(false);
    }
    setShowConfirmModal(null);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end font-sans">
      {isOpen && (
        <div className="relative w-80 sm:w-96 h-[460px] bg-white border border-gray-200 rounded-2xl shadow-2xl flex flex-col mb-3 overflow-hidden">
          
          {/* Header with Report and Block actions */}
          <div className="bg-red-700 text-white p-3 font-semibold flex justify-between items-center shadow-sm">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-green-400 rounded-full animate-pulse"></span>
              <span className="text-sm font-bold tracking-wide">HUST AI Buddy</span>
            </div>

            <div className="flex items-center gap-1.5">
              {/* Report Button */}
              <button
                onClick={() => setShowConfirmModal('report')}
                title="Report conversation"
                className="text-[11px] px-2 py-0.5 bg-red-800/80 hover:bg-red-900 rounded border border-red-600/60 transition"
              >
                Report
              </button>

              {/* Block Button */}
              <button
                onClick={() => setShowConfirmModal('block')}
                title="Block conversation"
                className="text-[11px] px-2 py-0.5 bg-red-800/80 hover:bg-red-900 rounded border border-red-600/60 transition"
              >
                Block
              </button>

              {/* Close chatbox button */}
              <button 
                onClick={() => setIsOpen(false)}
                className="text-white hover:text-gray-200 text-base font-bold ml-1 px-1"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Messages Stream */}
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
              <div className="bg-white text-gray-500 border border-gray-200 self-start rounded-xl rounded-bl-none p-2.5 text-xs italic shadow-sm flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-red-600 rounded-full animate-ping"></span>
                AI Buddy is typing...
              </div>
            )}
          </div>

          {/* Question Input */}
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

          {/* Confirm Report / Block Modal */}
          {showConfirmModal && (
            <div className="absolute inset-0 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-xl p-4 shadow-xl border border-gray-100 max-w-[260px] w-full text-center space-y-3">
                <h4 className="font-bold text-gray-800 text-sm">
                  {showConfirmModal === 'report' ? 'Confirm Report?' : 'Confirm Block?'}
                </h4>
                <p className="text-xs text-gray-500 leading-normal">
                  {showConfirmModal === 'report'
                    ? 'Report will be sent to administrators for review.'
                    : 'You will temporarily stop receiving responses from this conversation.'}
                </p>
                <div className="flex justify-center gap-2 pt-1">
                  <button
                    onClick={() => setShowConfirmModal(null)}
                    className="px-3 py-1.5 text-xs text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleConfirmAction}
                    className="px-3 py-1.5 text-xs text-white bg-red-600 hover:bg-red-700 font-medium rounded-lg transition"
                  >
                    Confirm
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      )}

      {/* Floating Chat Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 bg-red-700 text-white rounded-full shadow-lg flex items-center justify-center text-2xl hover:bg-red-800 hover:scale-105 active:scale-95 transition-all cursor-pointer"
      >
        💬
      </button>
    </div>
  );
}
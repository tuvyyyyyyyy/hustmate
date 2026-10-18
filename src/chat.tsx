import React from 'react';

export default function ChatScreen() {
  return (
    <div className="w-96 h-[844px] relative bg-white rounded-[44px] shadow-[0px_0px_0px_1px_rgba(0,0,0,0.08),0px_25px_60px_-15px_rgba(0,0,0,0.18)] outline outline-1 outline-offset-[-1px] outline-black/10 overflow-hidden mx-auto font-['Be_Vietnam_Pro']">
      
      {/* Status Bar */}
      <div className="w-96 px-7 pt-3 pb-1 left-0 top-0 absolute bg-white inline-flex justify-between items-center z-10">
        <div className="inline-flex flex-col justify-start items-start">
          <div className="text-black text-sm font-semibold leading-5">9:41</div>
        </div>
        <div className="flex justify-start items-center gap-1.5">
          <div className="w-4 h-3 bg-neutral-900 rounded-[2px]" />
          <div className="w-4 h-3 bg-neutral-900 rounded-[2px]" />
          <div className="w-5 h-2.5 p-0.5 rounded-sm outline outline-1 outline-black inline-flex justify-start items-center">
            <div className="w-3 h-full bg-black rounded-[1px]" />
          </div>
        </div>
      </div>

      {/* Header Bar */}
      <div className="w-96 px-4 py-2.5 left-0 top-[37px] absolute bg-white border-b border-black/10 inline-flex justify-between items-center z-10">
        <button className="w-9 h-9 rounded-full flex justify-center items-center hover:bg-neutral-100 transition-colors">
          <svg className="w-5 h-5 text-neutral-800" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <div className="flex justify-start items-center gap-3">
          <div className="w-10 h-10 relative">
            <img className="w-10 h-10 rounded-full border border-black/10 object-cover" src="https://placehold.co/40x40" alt="Chloe Avatar" />
            <span className="w-3 h-3 left-7 top-7 absolute bg-emerald-500 rounded-full border-2 border-white" />
          </div>
          <div className="flex flex-col justify-start items-start">
            <div className="inline-flex items-center gap-1.5">
              <span className="text-black text-base font-bold leading-5">Chloe Martin</span>
              <span className="text-xs">🇫🇷</span>
            </div>
            <div className="inline-flex items-center gap-1 text-xs">
              <span className="text-neutral-500 font-medium">Exchange Student</span>
              <span className="text-neutral-300">•</span>
              <span className="text-emerald-600 font-semibold">Active now</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button className="w-9 h-9 rounded-full flex justify-center items-center hover:bg-neutral-100 transition-colors">
            <svg className="w-5 h-5 text-neutral-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
          </button>
          <button className="w-9 h-9 rounded-full flex justify-center items-center hover:bg-neutral-100 transition-colors">
            <svg className="w-5 h-5 text-neutral-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Match Context Banner */}
      <div className="w-96 p-3.5 left-0 top-[98px] absolute bg-gray-50 border-b border-black/5 flex flex-col justify-start items-start gap-2 z-10">
        <div className="self-stretch inline-flex justify-between items-center">
          <div className="flex justify-start items-center gap-1.5">
            <span className="text-xs">🤝</span>
            <span className="text-neutral-800 text-xs font-bold uppercase tracking-wide">MATCH CONTEXT</span>
          </div>
          <div className="px-2 py-0.5 bg-red-100 rounded-full inline-flex">
            <span className="text-red-600 text-[10px] font-semibold">HUST Partner</span>
          </div>
        </div>
        <div className="self-stretch text-xs">
          <span className="text-neutral-700 font-medium">You both matched for </span>
          <span className="text-black font-semibold">Language Exchange</span>
          <span className="text-neutral-700 font-medium"> &amp; </span>
          <span className="text-black font-semibold">Tech Projects</span>
          <span className="text-neutral-700 font-medium">!</span>
        </div>
        <div className="self-stretch pt-0.5 flex flex-col gap-1.5">
          <span className="text-neutral-400 text-[10px] font-semibold uppercase tracking-wide">TAP QUICK ICEBREAKER:</span>
          <div className="flex flex-col gap-1.5">
            <button className="px-3 py-1.5 bg-white hover:bg-neutral-50 rounded-full outline outline-1 outline-black/10 text-left text-neutral-700 text-xs font-medium transition-colors">
              Hey Chloe! Welcome to Hanoi 🇻🇳
            </button>
            <button className="px-3 py-1.5 bg-white hover:bg-neutral-50 rounded-full outline outline-1 outline-black/10 text-left text-neutral-700 text-xs font-medium transition-colors">
              Free for a coffee at Ta Quang Buu library? ☕
            </button>
          </div>
        </div>
      </div>

      {/* Messages Stream */}
      <div className="w-96 h-[495px] px-4 pt-5 pb-36 left-0 top-[267px] absolute bg-white flex flex-col justify-start items-start gap-4 overflow-y-auto">
        <div className="self-stretch inline-flex justify-center items-start">
          <div className="px-3 py-1 bg-neutral-100 rounded-full outline outline-1 outline-black/5 text-neutral-500 text-xs font-medium">
            Today, October 24
          </div>
        </div>

        {/* Incoming Message */}
        <div className="self-stretch inline-flex justify-start items-end gap-2">
          <img className="w-7 h-7 rounded-full border border-black/10 object-cover" src="https://placehold.co/28x28" alt="Chloe" />
          <div className="max-w-72 flex flex-col items-start">
            <div className="px-3.5 py-3.5 bg-white rounded-2xl shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] outline outline-1 outline-black/10 text-neutral-900 text-xs leading-5">
              Hi! Excited to connect. Are there any<br/>good quiet coffee shops near campus<br/>to study?
            </div>
            <div className="pl-1 pt-1 text-neutral-400 text-[10px] font-medium">10:15 AM</div>
          </div>
        </div>

        {/* Outgoing Message */}
        <div className="self-stretch inline-flex justify-end items-end">
          <div className="max-w-72 flex flex-col items-end">
            <div className="pl-3.5 pr-4 py-3.5 bg-[#CE1528] rounded-2xl text-white text-xs leading-5 shadow-sm">
              Welcome to HUST! Yes, I know a few<br/>great spots around Tran Dai Nghia street.<br/>Let&apos;s grab coffee this Thursday!
            </div>
            <div className="pr-1 pt-1 inline-flex items-center gap-1 text-[10px] text-neutral-400 font-medium">
              <span>10:17 AM</span>
              <span>•</span>
              <span className="text-neutral-500 font-semibold">Delivered</span>
              <span className="text-[#CE1528] font-bold">✓✓</span>
            </div>
          </div>
        </div>

        {/* Typing Indicator */}
        <div className="self-stretch pt-1 inline-flex justify-start items-center gap-2">
          <img className="w-6 h-6 opacity-75 rounded-full border border-black/10 object-cover" src="https://placehold.co/24x24" alt="Chloe" />
          <div className="px-3 py-2 bg-neutral-100 rounded-2xl outline outline-1 outline-black/5 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce" />
            <span className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce [animation-delay:0.2s]" />
            <span className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce [animation-delay:0.4s]" />
            <span className="text-neutral-500 text-xs font-medium pl-1">Chloe is typing...</span>
          </div>
        </div>
      </div>

      {/* Input Box Bar */}
      <div className="w-96 px-3.5 pt-2.5 pb-3 left-0 top-[762px] absolute bg-white border-t border-black/10 flex flex-col items-center gap-3 z-10">
        <div className="self-stretch inline-flex justify-start items-center gap-2">
          <button className="w-9 h-9 rounded-full flex justify-center items-center hover:bg-neutral-100 transition-colors">
            <svg className="w-5 h-5 text-neutral-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
            </svg>
          </button>
          
          <div className="flex-1 px-3.5 py-2 bg-neutral-100 rounded-full outline outline-1 outline-black/5 flex items-center justify-between">
            <input 
              type="text" 
              placeholder="Type a message in English or Vietnamese..." 
              className="bg-transparent border-none outline-none text-xs text-neutral-800 placeholder-neutral-400 w-full"
            />
          </div>

          <button className="w-10 h-10 bg-[#CE1528] rounded-full flex justify-center items-center shadow-md hover:bg-red-700 transition-colors">
            <svg className="w-4 h-4 text-white translate-x-0.5" fill="currentColor" viewBox="0 0 20 20">
              <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
            </svg>
          </button>
        </div>
        <div className="w-32 h-1 bg-black/20 rounded-full" />
      </div>

    </div>
  );
}
import React from 'react';

export default function OnboardingScreen() {
  return (
    <div className="w-full py-4 bg-stone-100 flex justify-center items-center font-['Be_Vietnam_Pro']">
      <div className="flex-1 max-w-96 px-4 py-8 bg-white shadow-md rounded-[32px] flex flex-col justify-center items-start">
        <div className="self-stretch bg-white flex flex-col justify-start items-start">
          
          {/* Top Progress Bar */}
          <div className="self-stretch pb-4 flex flex-col justify-start items-start">
            <div className="self-stretch py-2 flex justify-between items-center">
              <button type="button" className="w-10 h-10 bg-zinc-100 rounded-lg flex justify-center items-center hover:bg-zinc-200 transition-colors">
                <span className="text-stone-900 font-bold text-sm">‹</span>
              </button>
              <div className="flex flex-col justify-start items-end gap-1">
                <div className="text-zinc-600 text-xs font-bold uppercase tracking-wide">STEP 1 OF 2</div>
                <div className="w-24 h-1.5 rounded-full flex justify-start items-center gap-1.5 overflow-hidden">
                  <div className="flex-1 h-full bg-[#CE1528] rounded-full" />
                  <div className="flex-1 h-full bg-neutral-200 rounded-full" />
                </div>
              </div>
            </div>
          </div>

          {/* Header & Title */}
          <div className="self-stretch pb-6 flex flex-col justify-start items-start gap-2">
            <div className="px-2.5 py-0.5 bg-red-100 rounded-full inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#CE1528]" />
              <span className="text-[#CE1528] text-xs font-bold tracking-wide">HUST Cross-Cultural Network</span>
            </div>
            <div className="self-stretch inline-flex items-center gap-2">
              <h1 className="text-stone-900 text-2xl font-bold leading-tight">Join HUSTMATE</h1>
              <span className="text-2xl">🎓</span>
            </div>
            <p className="text-zinc-600 text-sm font-normal leading-5">
              Connect with local buddies, exchange cultures, and study together at HUST.
            </p>
          </div>

          <div className="self-stretch flex flex-col justify-start items-start gap-5">
            
            {/* Status Selection */}
            <div className="self-stretch flex flex-col justify-start items-start gap-2">
              <div className="self-stretch flex justify-between items-center">
                <span className="text-zinc-600 text-xs font-bold uppercase tracking-wide">CHOOSE YOUR STUDENT STATUS</span>
                <span className="text-[#CE1528] text-xs font-semibold tracking-wide">Required</span>
              </div>
              <div className="self-stretch grid grid-cols-2 gap-2">
                
                {/* Local Student Option */}
                <div className="p-3 bg-red-50/60 border-2 border-[#CE1528] rounded-xl flex flex-col justify-between cursor-pointer">
                  <div className="flex justify-between items-start pb-2">
                    <span className="px-2 py-0.5 bg-[#CE1528] text-white rounded-full text-[11px] font-bold">
                      🇻🇳 HUST
                    </span>
                    <span className="w-3.5 h-3.5 rounded-full bg-[#CE1528] text-white text-[9px] flex items-center justify-center">✓</span>
                  </div>
                  <div>
                    <div className="text-stone-900 text-sm font-semibold">Local Student</div>
                    <div className="text-zinc-600 text-[11px]">Vietnam and HUST Buddy</div>
                  </div>
                </div>

                {/* International Option */}
                <div className="p-3 bg-white border border-stone-200 rounded-xl flex flex-col justify-between cursor-pointer hover:border-stone-300 transition-colors">
                  <div className="flex justify-between items-start pb-2">
                    <span className="px-2 py-0.5 bg-zinc-100 text-stone-800 rounded-full text-[11px] font-bold">
                      🌍 Global
                    </span>
                    <span className="w-3.5 h-3.5 rounded-full border border-neutral-300" />
                  </div>
                  <div>
                    <div className="text-stone-900 text-sm font-semibold">International</div>
                    <div className="text-zinc-500 text-[11px]">Exchange / Degree</div>
                  </div>
                </div>

              </div>
            </div>

            {/* Inputs Form */}
            <div className="self-stretch flex flex-col gap-3.5">
              
              {/* Full Name */}
              <div className="self-stretch flex flex-col gap-1">
                <label className="text-stone-900 text-xs font-semibold">
                  Full Name <span className="text-[#CE1528]">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g., Minh Anh or Alex Rivera"
                  className="w-full px-3.5 py-2.5 bg-zinc-100 rounded-lg text-sm text-stone-900 placeholder-zinc-400 outline-none focus:ring-1 focus:ring-[#CE1528]"
                />
              </div>

              {/* Email */}
              <div className="self-stretch flex flex-col gap-1">
                <label className="text-stone-900 text-xs font-semibold">
                  University Email <span className="text-[#CE1528]">*</span>
                </label>
                <input
                  type="email"
                  placeholder="student@sis.hust.edu.vn or uni email"
                  className="w-full px-3.5 py-2.5 bg-zinc-100 rounded-lg text-sm text-stone-900 placeholder-zinc-400 outline-none focus:ring-1 focus:ring-[#CE1528]"
                />
                <span className="text-zinc-500 text-[11px] pt-0.5">We use university email to verify real students</span>
              </div>

              {/* Major */}
              <div className="self-stretch flex flex-col gap-1">
                <label className="text-stone-900 text-xs font-semibold">
                  University and Major <span className="text-[#CE1528]">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g., HUST - SOICT or TU Munich"
                  className="w-full px-3.5 py-2.5 bg-zinc-100 rounded-lg text-sm text-stone-900 placeholder-zinc-400 outline-none focus:ring-1 focus:ring-[#CE1528]"
                />
              </div>

              {/* Password */}
              <div className="self-stretch flex flex-col gap-1">
                <label className="text-stone-900 text-xs font-semibold">
                  Password <span className="text-[#CE1528]">*</span>
                </label>
                <input
                  type="password"
                  placeholder="••••••••••••"
                  className="w-full px-3.5 py-2.5 bg-zinc-100 rounded-lg text-sm text-stone-900 placeholder-zinc-400 outline-none focus:ring-1 focus:ring-[#CE1528]"
                />
              </div>

            </div>

            {/* Interest Tags */}
            <div className="self-stretch flex flex-col gap-1.5">
              <span className="text-stone-900 text-xs font-semibold">What are you looking for?</span>
              <span className="text-zinc-500 text-xs">Select all that apply</span>
              <div className="flex flex-wrap gap-2 pt-1">
                <span className="px-3 py-1.5 bg-[#CE1528] text-white rounded-full text-xs font-semibold">
                  ✓ Language Exchange
                </span>
                <span className="px-3 py-1.5 bg-[#CE1528] text-white rounded-full text-xs font-semibold">
                  ✓ Study Partner
                </span>
                <span className="px-3 py-1.5 bg-stone-100 text-stone-800 rounded-full text-xs font-medium cursor-pointer">
                  Campus Guide
                </span>
                <span className="px-3 py-1.5 bg-stone-100 text-stone-800 rounded-full text-xs font-medium cursor-pointer">
                  Food and Culture Tour
                </span>
                <span className="px-3 py-1.5 bg-stone-100 text-stone-800 rounded-full text-xs font-medium cursor-pointer">
                  Project Collaboration
                </span>
              </div>
            </div>

            {/* Network Social Proof Banner */}
            <div className="self-stretch p-2.5 bg-stone-100 rounded-xl flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="flex -space-x-1.5">
                  <span className="w-7 h-7 bg-white rounded-lg shadow-sm border border-stone-200 flex items-center justify-center text-xs">🇻🇳</span>
                  <span className="w-7 h-7 bg-white rounded-lg shadow-sm border border-stone-200 flex items-center justify-center text-xs">🇩🇪</span>
                  <span className="w-7 h-7 bg-white rounded-lg shadow-sm border border-stone-200 flex items-center justify-center text-xs">🇯🇵</span>
                </div>
                <div>
                  <div className="text-stone-900 text-xs font-semibold leading-4">820+ Active Buddies</div>
                  <div className="text-zinc-500 text-[11px] leading-4">Matching with 42 nationalities</div>
                </div>
              </div>
              <span className="w-2.5 h-2.5 bg-[#CE1528] rounded-full" />
            </div>

            {/* Footer Buttons */}
            <div className="self-stretch pt-2 flex flex-col items-center gap-3">
              <button
                type="button"
                className="w-full py-3.5 bg-[#CE1528] hover:bg-red-700 text-white rounded-xl text-sm font-semibold transition-colors shadow-md"
              >
                Create My Account
              </button>

              <div className="text-center text-zinc-500 text-xs leading-5">
                By signing up, you agree to our{' '}
                <span className="text-stone-900 underline cursor-pointer">Community Guidelines</span>{' '}
                for a safe campus environment.
              </div>

              <div className="inline-flex items-center gap-1.5 pt-1 text-xs">
                <span className="text-zinc-500">Already have an account?</span>
                <span className="text-[#CE1528] font-bold cursor-pointer hover:underline">Log In</span>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
import React from 'react';

export default function UserProfileEdit() {
  return (
    <div className="self-stretch pt-14 pb-8 inline-flex justify-center items-start font-['Be_Vietnam_Pro']">
      <div className="w-96 self-stretch min-h-[844px] relative bg-white rounded-[44px] shadow-[0px_20px_50px_0px_rgba(0,0,0,0.15)] overflow-hidden">
        
        {/* Main Scroll Content */}
        <div className="w-96 h-[1253px] left-0 top-[100px] absolute bg-white inline-flex flex-col justify-start items-start overflow-hidden">
          <div className="self-stretch h-[1253px] relative bg-white">
            <div className="w-96 px-5 pt-4 pb-28 left-0 top-[60px] absolute inline-flex flex-col justify-start items-start gap-6">
              
              {/* Profile Photos & Categories */}
              <div className="self-stretch h-60 relative">
                <div className="w-80 max-w-80 pt-4 left-[15px] top-[112px] absolute inline-flex flex-col justify-start items-start">
                  <div className="w-full max-w-80 inline-flex justify-center items-start gap-3">
                    <div className="flex-1 h-20 bg-stone-100 rounded-xl inline-flex flex-col justify-center items-center gap-1">
                      <div className="w-7 h-7 bg-stone-200 rounded-full inline-flex justify-center items-center">
                        <div className="inline-flex flex-col justify-start items-start">
                          <div className="w-2.5 h-2.5 bg-stone-700" />
                        </div>
                      </div>
                      <div className="flex flex-col justify-start items-start">
                        <div className="text-stone-700 text-xs font-bold leading-4 tracking-wide">Campus</div>
                      </div>
                    </div>
                    <div className="flex-1 h-20 bg-stone-100 rounded-xl inline-flex flex-col justify-center items-center gap-1">
                      <div className="w-7 h-7 bg-stone-200 rounded-full inline-flex justify-center items-center">
                        <div className="inline-flex flex-col justify-start items-start">
                          <div className="w-2.5 h-2.5 bg-stone-700" />
                        </div>
                      </div>
                      <div className="flex flex-col justify-start items-start">
                        <div className="text-stone-700 text-xs font-bold leading-4 tracking-wide">Hobby</div>
                      </div>
                    </div>
                    <div className="flex-1 h-20 bg-stone-100 rounded-xl inline-flex flex-col justify-center items-center gap-1">
                      <div className="w-7 h-7 bg-stone-200 rounded-full inline-flex justify-center items-center">
                        <div className="inline-flex flex-col justify-start items-start">
                          <div className="w-2.5 h-2.5 bg-stone-700" />
                        </div>
                      </div>
                      <div className="flex flex-col justify-start items-start">
                        <div className="text-stone-700 text-xs font-bold leading-4 tracking-wide">Project</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-2.5 left-[21px] top-[208px] absolute inline-flex flex-col justify-start items-start">
                  <div className="flex flex-col justify-start items-center">
                    <div className="text-center text-zinc-600 text-xs font-normal leading-4">
                      Add photos representing your campus life and interests
                    </div>
                  </div>
                </div>

                <div className="left-[119px] top-0 absolute inline-flex flex-col justify-start items-start">
                  <div className="w-28 h-28 bg-stone-100 rounded-full shadow-md flex flex-col justify-center items-start overflow-hidden">
                    <img className="self-stretch flex-1 relative object-cover" src="https://placehold.co/112x112" alt="Avatar" />
                  </div>
                  <div className="w-9 h-9 left-[80px] top-[80px] absolute bg-[#CE1528] rounded-full inline-flex justify-center items-center shadow-md">
                    <div className="inline-flex flex-col justify-start items-center">
                      <div className="w-4 h-3.5 bg-white rounded-sm" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Form Fields */}
              <div className="self-stretch flex flex-col justify-start items-start gap-4">
                
                {/* Full Name */}
                <div className="self-stretch p-3.5 bg-white rounded-2xl shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] border border-black/5 flex flex-col justify-start items-start gap-1">
                  <div className="self-stretch flex flex-col justify-start items-start">
                    <div className="self-stretch">
                      <span className="text-stone-900 text-xs font-semibold leading-4 tracking-tight">Full Name </span>
                      <span className="text-[#CE1528] text-xs font-bold leading-4 tracking-tight">*</span>
                    </div>
                  </div>
                  <div className="self-stretch flex flex-col justify-start items-start overflow-hidden">
                    <div className="text-stone-900 text-base font-normal leading-6">Alex Rivera</div>
                  </div>
                </div>

                {/* Student Status */}
                <div className="self-stretch p-3.5 bg-white rounded-2xl shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] border border-black/5 flex flex-col justify-start items-start gap-2">
                  <div className="self-stretch flex flex-col justify-start items-start">
                    <div className="text-stone-900 text-xs font-semibold leading-4 tracking-tight">Student Status</div>
                  </div>
                  <div className="self-stretch inline-flex justify-start items-start gap-2">
                    <button type="button" className="px-5 py-2.5 bg-zinc-100 rounded-xl inline-flex flex-col justify-center items-center">
                      <div className="text-center text-stone-700 text-xs font-semibold leading-4 tracking-wide">Local Student (VN)</div>
                    </button>
                    <button type="button" className="px-8 py-2.5 bg-red-50 border border-[#CE1528]/20 rounded-xl shadow-sm inline-flex flex-col justify-center items-center">
                      <div className="text-center text-[#CE1528] text-xs font-semibold leading-4 tracking-wide">Intl. / Exchange</div>
                    </button>
                  </div>
                </div>

                {/* University & Major */}
                <div className="self-stretch p-3.5 bg-white rounded-2xl shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] border border-black/5 flex flex-col justify-start items-start gap-1">
                  <div className="self-stretch text-stone-900 text-xs font-semibold leading-4 tracking-tight">University and Major</div>
                  <div className="self-stretch inline-flex justify-start items-center gap-2">
                    <div className="inline-flex flex-col justify-start items-start">
                      <div className="w-4 h-3.5 bg-[#CE1528] rounded-sm" />
                    </div>
                    <div className="flex-1 inline-flex flex-col justify-start items-start overflow-hidden">
                      <div className="text-stone-900 text-sm font-normal leading-5">HUST - School of Information and Communication Technology</div>
                    </div>
                  </div>
                </div>

                {/* Languages Spoken */}
                <div className="self-stretch p-3.5 bg-white rounded-2xl shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] border border-black/5 flex flex-col justify-start items-start gap-2">
                  <div className="self-stretch flex flex-col justify-start items-start">
                    <div className="text-stone-900 text-xs font-semibold leading-4 tracking-tight">Languages Spoken</div>
                  </div>
                  <div className="self-stretch flex flex-wrap gap-2">
                    <div className="px-3 py-1.5 bg-zinc-100 rounded-full shadow-sm inline-flex justify-start items-center gap-1.5">
                      <div className="text-stone-900 text-xs font-semibold leading-4 tracking-tight">English - Fluent</div>
                      <span className="w-3.5 h-3.5 bg-zinc-400 text-white rounded-full flex items-center justify-center text-[10px]">✕</span>
                    </div>
                    <div className="px-3 py-1.5 bg-zinc-100 rounded-full shadow-sm inline-flex justify-start items-center gap-1.5">
                      <div className="text-stone-900 text-xs font-semibold leading-4 tracking-tight">Vietnamese - Native</div>
                      <span className="w-3.5 h-3.5 bg-zinc-400 text-white rounded-full flex items-center justify-center text-[10px]">✕</span>
                    </div>
                    <button type="button" className="px-3 py-1.5 bg-red-50 border border-[#CE1528]/30 rounded-full inline-flex justify-start items-center gap-1">
                      <span className="text-[#CE1528] text-xs font-semibold leading-4 tracking-tight">+ Add Language</span>
                    </button>
                  </div>
                </div>

                {/* Looking For */}
                <div className="self-stretch p-3.5 bg-white rounded-2xl shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] border border-black/5 flex flex-col justify-start items-start gap-2">
                  <div className="self-stretch inline-flex justify-between items-center">
                    <div className="text-stone-900 text-xs font-semibold leading-4 tracking-tight">Looking For</div>
                    <div className="text-zinc-500 text-[10px] font-bold leading-4 tracking-wide uppercase">Select all that apply</div>
                  </div>
                  <div className="self-stretch flex flex-wrap gap-2">
                    <div className="px-3 py-2 bg-red-50 border border-[#CE1528]/20 rounded-xl shadow-sm inline-flex justify-start items-center gap-1.5">
                      <div className="text-center text-[#CE1528] text-xs font-semibold leading-4 tracking-tight">✓ Study Partner</div>
                    </div>
                    <div className="px-3 py-2 bg-red-50 border border-[#CE1528]/20 rounded-xl shadow-sm inline-flex justify-start items-center gap-1.5">
                      <div className="text-center text-[#CE1528] text-xs font-semibold leading-4 tracking-tight">✓ Language Exchange</div>
                    </div>
                    <div className="px-3 py-2 bg-zinc-100 rounded-xl inline-flex justify-start items-center gap-1.5">
                      <div className="text-center text-stone-700 text-xs font-medium leading-4 tracking-tight">Local Guide and Food Tour</div>
                    </div>
                    <div className="px-3 py-2 bg-zinc-100 rounded-xl inline-flex justify-start items-center gap-1.5">
                      <div className="text-center text-stone-700 text-xs font-medium leading-4 tracking-tight">Hackathon Team</div>
                    </div>
                  </div>
                </div>

                {/* About Me */}
                <div className="self-stretch p-3.5 bg-white rounded-2xl shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] border border-black/5 flex flex-col justify-start items-start gap-1.5">
                  <div className="self-stretch inline-flex justify-between items-center">
                    <div className="text-stone-900 text-xs font-semibold leading-4 tracking-tight">About Me</div>
                    <div className="text-zinc-500 text-xs font-bold leading-4 tracking-wide">185/300</div>
                  </div>
                  <div className="self-stretch text-stone-900 text-sm font-normal leading-6">
                    Passionate about machine learning and cloud architectures. Looking to practice conversational Vietnamese while sharing German/English, exploring Hanoi cafes, and building cool hackathon projects!
                  </div>
                </div>

              </div>
            </div>

            {/* Top Bar inside Form */}
            <div className="w-96 px-5 py-3 left-0 top-0 absolute bg-white shadow-sm inline-flex justify-between items-center z-10">
              <button type="button" className="w-9 h-9 bg-stone-100 rounded-full flex justify-center items-center">
                <span className="text-stone-900 font-bold">‹</span>
              </button>
              <div className="text-center text-stone-900 text-lg font-semibold leading-6">Edit Profile</div>
              <button type="button" className="px-2 py-1 rounded-lg inline-flex flex-col justify-center items-center">
                <span className="text-center text-[#CE1528] text-sm font-semibold leading-5 tracking-tight">Save</span>
              </button>
            </div>

            {/* Save Button */}
            <div className="w-96 p-4 left-0 top-[1173px] absolute bg-white/95 shadow-md backdrop-blur-sm inline-flex flex-col justify-start items-start z-10">
              <button type="button" className="self-stretch py-3.5 bg-[#CE1528] rounded-2xl inline-flex justify-center items-center gap-2 text-white text-sm font-semibold shadow-md">
                Save Profile
              </button>
            </div>

          </div>
        </div>

        {/* Global Status Bar */}
        <div className="w-96 h-11 px-6 left-0 top-0 absolute bg-white inline-flex justify-between items-center z-20">
          <div className="text-stone-900 text-xs font-bold leading-4 tracking-tight">9:41</div>
          <div className="flex justify-start items-center gap-1.5">
            <div className="w-2.5 h-2.5 bg-stone-900 rounded-[2px]" />
            <div className="w-4 h-3 bg-stone-900 rounded-[2px]" />
            <div className="w-2 h-3.5 bg-stone-900 rounded-[2px]" />
          </div>
        </div>

        {/* Global App Header */}
        <div className="w-96 h-14 px-4 left-0 top-[44px] absolute bg-white shadow-sm inline-flex justify-between items-center z-20">
          <button type="button" className="w-9 h-9 bg-stone-100 rounded-full flex justify-center items-center">
            <span className="text-xs">☰</span>
          </button>
          <div className="flex justify-start items-center gap-2">
            <div className="text-stone-900 text-lg font-semibold leading-6">HUSTMATE</div>
            <div className="px-1.5 py-0.5 bg-stone-200 rounded-sm text-stone-700 text-xs font-bold leading-4 tracking-wide">HUST</div>
          </div>
          <button type="button" className="w-9 h-9 bg-stone-100 rounded-full flex justify-center items-center">
            <span className="text-xs">🔔</span>
          </button>
        </div>

        {/* Global Bottom Navigation */}
        <div className="w-96 h-16 px-6 left-0 top-[1353px] absolute bg-white shadow-md inline-flex items-center justify-around z-20">
          <button type="button" className="inline-flex flex-col justify-start items-center gap-0.5">
            <div className="text-[#CE1528] text-xs font-bold leading-4 tracking-wide">Discover</div>
          </button>
          <button type="button" className="inline-flex flex-col justify-start items-center gap-0.5">
            <div className="text-stone-700 text-xs font-bold leading-4 tracking-wide">Projects</div>
          </button>
          <button type="button" className="inline-flex flex-col justify-start items-center gap-0.5">
            <div className="text-stone-700 text-xs font-bold leading-4 tracking-wide">Connect</div>
          </button>
          <button type="button" className="inline-flex flex-col justify-start items-center gap-0.5">
            <div className="text-stone-700 text-xs font-bold leading-4 tracking-wide">Me</div>
          </button>
        </div>

      </div>
    </div>
  );
}
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8FAF9]">
      <div className="mb-8 flex items-center gap-2.5">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: '#00C16A' }}
        >
          <span className="text-white font-bold text-sm leading-none">H</span>
        </div>
        <span className="text-[18px] font-bold text-[#111111] tracking-tight">
          Hadiel IM
        </span>
      </div>
      {children}
    </div>
  )
}

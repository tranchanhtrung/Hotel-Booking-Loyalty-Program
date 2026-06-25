import React, { useState } from 'react';
import { Mail, CheckCircle2, ShieldAlert, Sparkles, Send, Trash2, Globe } from 'lucide-react';

interface SettingsPanelProps {
  reservationEmail: string;
  onReservationEmailChange: (newEmail: string) => void;
  emailLogs: Array<{
    id: string;
    timestamp: string;
    to: string;
    type: 'customer' | 'hotel';
    subject: string;
    body: string;
    bookingId: string;
  }>;
  onClearLogs: () => void;
}

export default function SettingsPanel({
  reservationEmail,
  onReservationEmailChange,
  emailLogs,
  onClearLogs
}: SettingsPanelProps) {
  const [emailInput, setEmailInput] = useState(reservationEmail);
  const [successMsg, setSuccessMsg] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim()) {
      alert('Vui lòng nhập địa chỉ email hợp lệ!');
      return;
    }
    onReservationEmailChange(emailInput.trim());
    setSuccessMsg('Cập nhật địa chỉ email nhận đặt phòng của khách sạn thành công!');
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Decorative intro banner */}
      <div className="relative rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 p-8 sm:p-12">
        <div className="absolute inset-0 bg-cover bg-center opacity-10" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80')" }} />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
        
        <div className="relative space-y-3 max-w-2xl">
          <span className="text-xs font-bold font-mono text-amber-400 uppercase tracking-widest block">
            ⚙️ KHU VỰC THIẾT LẬP &amp; QUẢN TRỊ VIÊN
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white font-sans">
            Cài Đặt Hệ Thống <br />
            <span className="bg-gradient-to-r from-amber-400 via-amber-200 to-yellow-500 bg-clip-text text-transparent">
              L'Horizon Boutique
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-xl">
            Cấu hình các tham số vận hành khách sạn, hòm thư Reservation của khách sạn, và giám sát lịch trình gửi thư xác thực tự động trực tuyến.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Settings options Column */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-[#FDFCFB] border border-[#1A1A1A]/10 p-6 md:p-8 rounded-none text-[#1A1A1A] space-y-6 shadow-sm">
            <h2 className="text-lg font-serif italic text-[#1A1A1A] border-b border-[#1A1A1A]/10 pb-3">
              Thông Tin Khai Báo
            </h2>

            {successMsg && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 text-xs rounded-none flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs uppercase tracking-wider font-semibold text-[#1A1A1A]/60">
                  Email Reservation Khách sạn:
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-[#1A1A1A]/40">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="reservation@lhorizon-resort.com"
                    className="w-full bg-white border border-[#1A1A1A]/15 focus:border-[#1A1A1A] rounded-none py-2 px-3 pl-9 text-xs font-mono placeholder-[#1A1A1A]/30 outline-none transition-all"
                  />
                </div>
                <p className="text-[10px] text-[#1A1A1A]/50 italic leading-relaxed">
                  * Mọi yêu cầu đặt phòng mới của khách hàng sẽ tự động gửi một bản sao chi tiết lưu lại tới email này để bộ phận lễ tân thụ lý thông suốt.
                </p>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-[#1A1A1A] text-white text-xs uppercase tracking-widest font-semibold hover:bg-[#C5A059] hover:text-white transition-all cursor-pointer rounded-none"
              >
                Cập nhật cấu hình email
              </button>
            </form>

            <div className="pt-4 border-t border-[#1A1A1A]/5 space-y-3.5 text-xs text-[#1A1A1A]/85">
              <span className="text-[10px] uppercase tracking-widest text-[#C5A059] font-mono font-bold block">
                TRẠNG THÁI MÁY CHỦ THƯ (SMTP STATUS)
              </span>
              <div className="flex justify-between items-center bg-[#F9F7F4] p-3 border border-[#1A1A1A]/5">
                <span className="font-semibold flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
                  <span>Cổng SMTP Mô Phỏng</span>
                </span>
                <span className="text-[10px] font-mono text-emerald-700 font-bold uppercase">Sẵn Sàng</span>
              </div>
              <p className="text-[10px] text-[#1A1A1A]/50 leading-relaxed font-light">
                Cổng Email mô phỏng luôn trực tuyến và tự động lưu lại các mẫu thư thông báo để tiện kiểm thử luồng nghiệp vụ trên môi trường Preview mà không cần cấu hình API key phức tạp.
              </p>
            </div>
          </div>
        </div>

        {/* Email Logs monitoring Console */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-[#FDFCFB] border border-[#1A1A1A]/10 p-6 md:p-8 rounded-none text-[#1A1A1A] space-y-4 shadow-sm flex flex-col min-h-[460px]">
            <div className="flex justify-between items-center border-b border-[#1A1A1A]/10 pb-3 flex-shrink-0">
              <div>
                <h2 className="text-lg font-serif italic text-[#1A1A1A]">
                  Giám Sát Delivery Thư Tự Động
                </h2>
                <p className="text-[11px] text-[#1A1A1A]/50 font-light">
                  Lịch sử thư xác nhận đặt phòng vừa gửi đi tới Khách hàng &amp; Khách sạn
                </p>
              </div>
              {emailLogs.length > 0 && (
                <button
                  onClick={onClearLogs}
                  className="px-3 py-1.5 border border-red-200 hover:bg-rose-50 hover:text-rose-700 text-[10px] uppercase tracking-wider text-rose-600 font-bold transition-all flex items-center gap-1.5 rounded-none cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  Xóa lịch sử thư
                </button>
              )}
            </div>

            {emailLogs.length === 0 ? (
              <div className="flex-grow flex flex-col items-center justify-center text-center p-8 border border-dashed border-[#1A1A1A]/10 my-4 space-y-3.5">
                <div className="w-12 h-12 rounded-full bg-[#C5A059]/5 border border-[#C5A059]/15 flex items-center justify-center text-[#C5A059]">
                  <Mail className="w-5 h-5" />
                </div>
                <div className="space-y-1 max-w-sm">
                  <p className="text-xs font-semibold text-[#1A1A1A]/80">Hộp Thư Chưa Nhận Biên Lai Nào</p>
                  <p className="text-[11px] text-[#1A1A1A]/50 leading-relaxed font-light">
                    Tiến hành thực hiện giao dịch "Đặt phòng" tại danh mục phòng nghỉ, điền email cá nhân và hoàn thành giữ chỗ. Mail xác nhận sẽ ngay lập tức được trigger &amp; lập log tại đây.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-6 max-h-[500px] overflow-y-auto pr-2 pb-2">
                {emailLogs.map((log) => (
                  <div key={log.id} className="border border-[#1A1A1A]/10 bg-white rounded-none shadow-xs p-4.5 space-y-3 transition-colors hover:border-[#C5A059]/40">
                    
                    {/* Header bar of email */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#1A1A1A]/5 pb-2 text-[10px] font-mono">
                      <div className="flex items-center gap-2">
                        {log.type === 'customer' ? (
                          <span className="px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-200/50 font-sans font-bold uppercase tracking-wider rounded-none">
                            👤 KHÁCH HÀNG
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-200/50 font-sans font-bold uppercase tracking-wider rounded-none">
                            🏢 RESERVATION HOTELS
                          </span>
                        )}
                        <span className="text-[#1A1A1A]/50">{log.timestamp}</span>
                      </div>
                      <span className="text-[#1A1A1A]/60 font-sans">Mã booking: <strong className="text-[#1A1A1A] font-semibold">{log.bookingId}</strong></span>
                    </div>

                    {/* From / To detail rows */}
                    <div className="text-[11px] font-mono space-y-1 text-[#1A1A1A]/70">
                      <div>
                        <span className="inline-block w-12 font-bold text-[#1A1A1A]/40 text-left">Từ:</span>
                        <span>no-reply@lhorizon-resort.com (L'Horizon SMTP Mail Server)</span>
                      </div>
                      <div>
                        <span className="inline-block w-12 font-bold text-[#1A1A1A]/40 text-left">Đến:</span>
                        <span className="text-[#1A1A1A] font-semibold underline underline-offset-2 select-all">{log.to}</span>
                      </div>
                      <div>
                        <span className="inline-block w-12 font-bold text-[#1A1A1A]/40 text-left">Tiêu đề:</span>
                        <span className="text-[#C5A059] font-bold select-all italic font-serif">{log.subject}</span>
                      </div>
                    </div>

                    {/* Email body visual mockup rendering */}
                    <div className="p-4 bg-[#F9F7F4] border border-[#1A1A1A]/5 rounded-none font-sans text-xs text-[#1A1A1A]/85 whitespace-pre-line leading-relaxed border-l-3 border-l-[#C5A059] select-text">
                      {log.body}
                    </div>

                    {/* Status delivery verification */}
                    <div className="flex items-center justify-end text-[10px] font-mono space-x-1.5 text-emerald-700">
                      <Send className="w-3.5 h-3.5" />
                      <span className="font-bold uppercase">Đã gửi tự động thành công (Status: Delivered)</span>
                    </div>

                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        
      </div>
    </div>
  );
}

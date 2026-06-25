import React, { useState } from 'react';
import { Booking, Member } from '../types';
import { Star, Calendar, Trash2, ShieldCheck, Heart, Sparkles, MessageSquarePlus, Smile } from 'lucide-react';

interface BookingHistoryProps {
  bookings: Booking[];
  member: Member;
  onCancelBooking: (bookingId: string) => void;
  onAddReviewPoints: (pointsEarned: number, feedbackMsg: string) => void;
}

export default function BookingHistory({ bookings, member, onCancelBooking, onAddReviewPoints }: BookingHistoryProps) {
  const [reviewBookingId, setReviewBookingId] = useState<string | null>(null);
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState<string>('');
  const [reviewGiftMsg, setReviewGiftMsg] = useState<string | null>(null);

  const handleReviewSubmit = (e: React.FormEvent, bookingId: string) => {
    e.preventDefault();
    if (!comment.trim()) return;

    // Simulate review upload
    onAddReviewPoints(20, `Cảm ơn bạn đã đóng góp ý kiến. Hệ thống L'Horizon đã gửi thêm +20 AP điểm thưởng vào ví hội viên của bạn.`);
    setReviewGiftMsg('Đã đăng cảm nhận thành công! Bạn nhận thêm +20 AP điểm thưởng thành viên!');
    setReviewBookingId(null);
    setComment('');
    setRating(5);

    setTimeout(() => {
      setReviewGiftMsg(null);
    }, 5000);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-300 text-[#1A1A1A]">
      
      {/* Introduction banner */}
      <div className="flex justify-between items-center border-b border-[#1A1A1A]/10 pb-6">
        <div>
          <h2 className="text-2xl font-serif italic text-[#1A1A1A] font-normal">Hành Trình Lưu Trú</h2>
          <p className="text-xs text-[#1A1A1A]/60 mt-1.5 leading-relaxed font-light">
            Tra cứu lịch trình nghỉ dưỡng, hóa đơn điện tử và gửi đóng góp ý kiến để nhận thêm dặm thưởng AP danh giá.
          </p>
        </div>
      </div>

      {reviewGiftMsg && (
        <div className="bg-[#F9F7F4] border border-[#C5A059]/30 text-[#C5A059] p-4 rounded-none text-xs font-serif italic flex items-center space-x-2.5 shadow-sm">
          <Smile className="w-5 h-5 text-[#C5A059]" />
          <span>{reviewGiftMsg}</span>
        </div>
      )}

      {bookings.length === 0 ? (
        <div className="bg-[#F9F7F4] border border-[#1A1A1A]/10 p-12 rounded-none text-center space-y-5">
          <div className="bg-white p-4 rounded-full border border-[#1A1A1A]/5 inline-flex items-center justify-center text-[#1A1A1A]/40">
            <Calendar className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h3 className="text-sm uppercase tracking-widest font-semibold text-[#1A1A1A]/80">Chưa có lịch đặt phòng nào</h3>
            <p className="text-xs text-[#1A1A1A]/50 max-w-md mx-auto leading-relaxed">
              Bạn chưa tiến hành giao dịch đặt phòng nghỉ nào trong thời gian qua. Hãy khám phá danh mục các phòng suite hào hoa của L'Horizon để lên kế hoạch cho kỳ nghỉ trọn vẹn tiếp theo!
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {bookings.map((booking) => {
            const isUpcoming = booking.status === 'Upcoming';
            const isCompleted = booking.status === 'Completed';

            return (
              <div
                key={booking.id}
                className="bg-white border border-[#1A1A1A]/10 rounded-none p-6 hover:shadow-md transition-all duration-350 flex flex-col md:flex-row gap-6 items-start justify-between"
              >
                
                {/* Thumbnail info */}
                <div className="flex gap-5 items-start">
                  <img
                    src={booking.image}
                    alt={booking.roomName}
                    className="w-28 h-20 object-cover rounded-none border border-[#1A1A1A]/10 flex-shrink-0 bg-[#EAEAEA]"
                    referrerPolicy="no-referrer"
                  />
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-mono tracking-wider text-[#C5A059] font-bold">{booking.id}</span>
                      <span className={`text-[9px] font-bold px-2.5 py-0.5 rounded-none uppercase leading-none border ${
                        isUpcoming
                          ? 'bg-[#C5A059]/10 text-[#C5A059] border-[#C5A059]/35'
                          : isCompleted
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-rose-50 text-rose-800 border-rose-200'
                      }`}>
                        {isUpcoming ? 'Sắp tới (Đã thanh toán)' : isCompleted ? 'Đã lưu trú' : 'Đã hủy'}
                      </span>
                    </div>

                    <h4 className="text-base font-serif italic text-[#1A1A1A] font-normal">{booking.roomName}</h4>
                    <p className="text-xs text-[#1A1A1A]/65">{booking.roomType} • {booking.totalGuests} khách hàng</p>
                    <p className="text-[11px] text-[#1A1A1A]/50 mt-1 flex items-center">
                      <Calendar className="w-3.5 h-3.5 text-[#C5A059] mr-1.5" />
                      <span>{booking.checkIn} đến {booking.checkOut} ({booking.nights} đêm)</span>
                    </p>
                  </div>
                </div>

                {/* Amount details and interaction triggers */}
                <div className="w-full md:w-auto text-right flex flex-col justify-between items-end gap-4">
                  
                  {/* Ledger summary */}
                  <div>
                    <span className="block text-[9px] text-[#1A1A1A]/40 uppercase tracking-widest leading-none mb-1.5">
                      Tổng tiền thanh toán:
                    </span>
                    <span className="text-lg font-serif italic text-[#1A1A1A]">
                      {booking.finalAmount.toLocaleString()} VNĐ
                    </span>
                    {booking.discountAmount > 0 && (
                      <span className="block text-[9px] text-emerald-700 tracking-wider font-semibold">
                        (Đã áp dụng ưu đãi -{booking.discountAmount.toLocaleString()}đ)
                      </span>
                    )}
                  </div>

                  {/* Operational triggers */}
                  <div className="flex justify-end gap-2 text-xs">
                    
                    {/* Cancellation Trigger */}
                    {isUpcoming && (
                      <button
                        onClick={() => {
                          if (confirm('Bạn có thực sự chắc chắn muốn hủy đặt phòng này? Toàn bộ chi phí sẽ được hoàn trả thẻ gốc và điểm thưởng AP tương ứng sẽ được tự động khấu trừ khỏi ví tài khoản.')) {
                            onCancelBooking(booking.id);
                          }
                        }}
                        className="px-4 py-2 bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 transition-colors rounded-none font-medium text-xs cursor-pointer flex items-center space-x-1.5 uppercase tracking-wider"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hủy Lịch</span>
                      </button>
                    )}

                    {/* Review Rating triggers */}
                    {isCompleted && (
                      <button
                        onClick={() => setReviewBookingId(booking.id)}
                        className="px-4 py-2 bg-[#1A1A1A] text-white text-xs uppercase tracking-widest font-semibold rounded-none hover:bg-[#C5A059] transition-all cursor-pointer flex items-center space-x-1.5"
                      >
                        <MessageSquarePlus className="w-3.5 h-3.5" />
                        <span>Viết đánh giá (+20 AP)</span>
                      </button>
                    )}

                  </div>

                </div>

                {/* Sub-form for typing review rating */}
                {reviewBookingId === booking.id && (
                  <div className="w-full mt-4 bg-[#F9F7F4] p-6 rounded-none border border-[#1A1A1A]/10 space-y-4 animate-in slide-in-from-top-3 duration-250">
                    <div className="flex justify-between items-center border-b border-[#1A1A1A]/5 pb-2">
                      <span className="text-xs uppercase tracking-wider font-semibold">Đánh giá kỳ nghỉ của bạn</span>
                      <button onClick={() => setReviewBookingId(null)} className="text-[#1A1A1A]/50 hover:text-black hover:underline text-xs capitalize cursor-pointer">đóng</button>
                    </div>

                    <form onSubmit={(e) => handleReviewSubmit(e, booking.id)} className="space-y-4">
                      {/* Interactive Stars Selection */}
                      <div className="flex items-center space-x-2">
                        <span className="text-xs text-[#1A1A1A]/70 font-serif italic">Mức độ hài lòng của hội viên:</span>
                        <div className="flex items-center space-x-1">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <button
                              key={s}
                              type="button"
                              onClick={() => setRating(s)}
                              className="bg-transparent text-[#C5A059] p-0.5 outline-none cursor-pointer"
                            >
                              <Star className={`w-5 h-5 ${s <= rating ? 'fill-[#C5A059] text-[#C5A059]' : 'text-slate-300'}`} />
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <textarea
                          rows={2}
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          placeholder="Hãy mô tả cảm nhận của bạn về phòng suite nghỉ ngơi, chất lượng phục vụ của quản gia, ẩm thực buffet hoặc các góc thư giãn bãi biển..."
                          className="w-full bg-white border border-[#1A1A1A]/15 rounded-none py-3 px-4 text-xs text-[#1A1A1A] placeholder-[#1A1A1A]/40 focus:border-[#1A1A1A] outline-none transition-all duration-200"
                        />
                      </div>

                      <button
                        type="submit"
                        className="py-2.5 px-5 bg-[#1A1A1A] text-white text-xs uppercase tracking-widest font-semibold rounded-none hover:bg-[#C5A059] transition-all cursor-pointer"
                      >
                        Gửi Đánh Giá Ngay &amp; Nhận 20 AP
                      </button>
                    </form>
                  </div>
                )}

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}

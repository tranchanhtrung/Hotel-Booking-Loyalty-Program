import React, { useState, useEffect } from 'react';
import { Room, Member, Booking, LoyaltyTier } from '../types';
import { LOYALTY_TIERS } from '../data';
import { X, Calendar, Users, CreditCard, ShieldCheck, CheckCircle2, Award, Info, RefreshCw, Smartphone } from 'lucide-react';

interface BookingModalProps {
  room: Room;
  member: Member;
  onClose: () => void;
  onBookingSuccess: (booking: Booking) => void;
  activeRedeemedVouchers: Array<{ id: string; desc: string; discount: number }>;
  onUseVoucher: (id: string) => void;
  initialCheckIn?: string;
  initialCheckOut?: string;
  bookings?: Booking[];
  loyaltyTiers?: LoyaltyTier[];
}

export default function BookingModal({ room, member, onClose, onBookingSuccess, activeRedeemedVouchers, onUseVoucher, initialCheckIn, initialCheckOut, bookings = [], loyaltyTiers }: BookingModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1); // 1: Setup Details, 2: Payment Details, 3: Completed Invoice
  
  // Dates setup
  const [checkIn, setCheckIn] = useState(initialCheckIn || '2026-06-25');
  const [checkOut, setCheckOut] = useState(initialCheckOut || '2026-06-28');
  const [nights, setNights] = useState(3);
  const [guests, setGuests] = useState(1);
  const [roomsCount, setRoomsCount] = useState(1);
  const [bedroomConfig, setBedroomConfig] = useState('King Bed Cao Cấp');
  const [selectedVoucherId, setSelectedVoucherId] = useState<string>('');

  // Info fields for reservation / guarantee hold
  const [guestName, setGuestName] = useState(member.fullName || '');
  const [guestPhone, setGuestPhone] = useState(member.phone || '');
  const [guestEmail, setGuestEmail] = useState(member.email || '');
  const [guestNotes, setGuestNotes] = useState('');

  // Payment form setup (For holding / Guarantee)
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardFocused, setCardFocused] = useState<boolean>(false); // for credit card visual effect

  // Errors state
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [completedBooking, setCompletedBooking] = useState<Booking | null>(null);

  // Pre-fill on member changes
  useEffect(() => {
    if (member.isLoggedIn) {
      if (!guestName && member.fullName) setGuestName(member.fullName);
      if (!guestPhone && member.phone) setGuestPhone(member.phone);
      if (!guestEmail && member.email) setGuestEmail(member.email);
    }
  }, [member]);

  // Recalculate nights when dates modify
  useEffect(() => {
    const d1 = new Date(checkIn);
    const d2 = new Date(checkOut);
    const diffTime = d2.getTime() - d1.getTime();
    const calculatedNights = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (calculatedNights > 0) {
      setNights(calculatedNights);
      setErrors(prev => ({ ...prev, dates: '' }));
    } else {
      setNights(0);
      setErrors(prev => ({ ...prev, dates: 'Ngày trả phòng phải sau ngày nhận phòng ít nhất 1 ngày!' }));
    }
  }, [checkIn, checkOut]);

  const [roomDailyAvailability, setRoomDailyAvailability] = useState<Array<{ date: string; formattedDate: string; formattedDay: string; available: number }>>([]);

  useEffect(() => {
    if (!room || !bookings) return;
    const list = [];
    const baseDate = checkIn ? new Date(checkIn) : new Date();
    
    for (let i = 0; i < 7; i++) {
      const d = new Date(baseDate);
      d.setDate(baseDate.getDate() + i);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const dateStr = `${yyyy}-${mm}-${dd}`;
      
      const formattedDate = `${dd}/${mm}`;
      const daysOfWeek = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
      const formattedDay = i === 0 ? 'Nhận phòng' : daysOfWeek[d.getDay()];

      const totalQuantity = room.quantity ?? 10;
      const bookedCount = bookings.filter(b => {
        return b.roomId === room.id && 
               b.status !== 'Cancelled' && 
               dateStr >= b.checkIn && 
               dateStr < b.checkOut;
      }).length;

      list.push({
        date: dateStr,
        formattedDate,
        formattedDay,
        available: Math.max(0, totalQuantity - bookedCount)
      });
    }
    setRoomDailyAvailability(list);
  }, [checkIn, room, bookings]);

  // Recalculate prices
  const tiers = loyaltyTiers && loyaltyTiers.length > 0 ? loyaltyTiers : LOYALTY_TIERS;
  const activeTier = tiers.find(t => t.name === member.tier) || tiers[0];
  const originalSubtotal = room.price * nights * roomsCount;
  const loyaltyDiscountValue = originalSubtotal * activeTier.discountRate;
  
  // Voucher reduction application
  const selectedVoucher = activeRedeemedVouchers.find(v => v.id === selectedVoucherId);
  const voucherDiscountValue = selectedVoucher ? selectedVoucher.discount : 0;

  const totalDiscount = loyaltyDiscountValue + voucherDiscountValue;
  const finalPrice = Math.max(0, originalSubtotal - totalDiscount);
  const pointsEarned = Math.round(finalPrice * 0.0001); // 1 AP per 10,000 VNĐ

  // Card formatting helpers
  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length > 0) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCardNumber(e.target.value);
    if (formatted.length <= 19) {
      setCardNumber(formatted);
    }
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let clean = e.target.value.replace(/[^0-9]/g, '');
    if (clean.length > 4) clean = clean.substring(0, 4);

    if (clean.length > 2) {
      setCardExpiry(`${clean.substring(0, 2)}/${clean.substring(2)}`);
    } else {
      setCardExpiry(clean);
    }
  };

  // Step transitions
  useEffect(() => {
    if (!checkIn || !checkOut || !room || !bookings) return;
    
    const d1 = new Date(checkIn);
    const d2 = new Date(checkOut);
    if (d1 >= d2) {
      setErrors(prev => {
        const copy = { ...prev };
        delete copy.roomsCount;
        return copy;
      });
      return;
    }
    
    let tempDate = new Date(d1);
    let minAvailable = room.quantity ?? 10;
    let limitDateStr = '';
    
    while (tempDate < d2) {
      const yyyy = tempDate.getFullYear();
      const mm = String(tempDate.getMonth() + 1).padStart(2, '0');
      const dd = String(tempDate.getDate()).padStart(2, '0');
      const dateStr = `${yyyy}-${mm}-${dd}`;
      
      const bookedCount = bookings.filter(b => {
        return b.roomId === room.id && 
               b.status !== 'Cancelled' && 
               dateStr >= b.checkIn && 
               dateStr < b.checkOut;
      }).length;
      
      const totalQuantity = room.quantity ?? 10;
      const available = Math.max(0, totalQuantity - bookedCount);
      if (available < minAvailable) {
        minAvailable = available;
        limitDateStr = `${dd}/${mm}`;
      }
      
      tempDate.setDate(tempDate.getDate() + 1);
    }
    
    if (roomsCount > minAvailable) {
      setErrors(prev => ({
        ...prev,
        roomsCount: `Hệ thống chỉ còn trống ${minAvailable} phòng thuộc hạng này vào ngày ${limitDateStr}. Vui lòng giảm số lượng phòng đặt!`
      }));
    } else {
      setErrors(prev => {
        const copy = { ...prev };
        delete copy.roomsCount;
        return copy;
      });
    }
  }, [checkIn, checkOut, roomsCount, room, bookings]);

  const validateStep1 = () => {
    const stepErrors: Record<string, string> = {};
    if (nights <= 0) {
      stepErrors.dates = 'Khoảng thời gian lưu trú không hợp lệ!';
    }
    
    if (checkIn && checkOut && nights > 0) {
      const d1 = new Date(checkIn);
      const d2 = new Date(checkOut);
      let tempDate = new Date(d1);
      let minAvailable = room.quantity ?? 10;
      let limitDateStr = '';
      
      while (tempDate < d2) {
        const yyyy = tempDate.getFullYear();
        const mm = String(tempDate.getMonth() + 1).padStart(2, '0');
        const dd = String(tempDate.getDate()).padStart(2, '0');
        const dateStr = `${yyyy}-${mm}-${dd}`;
        
        const bookedCount = bookings.filter(b => {
          return b.roomId === room.id && 
                 b.status !== 'Cancelled' && 
                 dateStr >= b.checkIn && 
                 dateStr < b.checkOut;
        }).length;
        
        const totalQuantity = room.quantity ?? 10;
        const available = Math.max(0, totalQuantity - bookedCount);
        if (available < minAvailable) {
          minAvailable = available;
          limitDateStr = `${dd}/${mm}`;
        }
        
        tempDate.setDate(tempDate.getDate() + 1);
      }
      
      if (roomsCount > minAvailable) {
        stepErrors.roomsCount = `Hệ thống chỉ còn trống ${minAvailable} phòng thuộc hạng này vào ngày ${limitDateStr}. Vui lòng giảm số lượng phòng đặt!`;
      }
    }

    if (guests > room.capacity * roomsCount) {
      stepErrors.guests = `Phòng này chỉ phục vụ tối đa ${room.capacity * roomsCount} khách tổng cộng với số lượng ${roomsCount} phòng ngủ. Quý khách vui lòng giảm tổng số khách hoặc tăng số lượng phòng!`;
    }
    if (!guestName.trim()) {
      stepErrors.guestName = 'Vui lòng điền họ và tên người lưu trú!';
    }
    if (!guestPhone.trim()) {
      stepErrors.guestPhone = 'Vui lòng điền số điện thoại liên lạc!';
    }
    if (!guestEmail.trim()) {
      stepErrors.guestEmail = 'Vui lòng điền email liên hệ!';
    } else if (!/\S+@\S+\.\S+/.test(guestEmail)) {
      stepErrors.guestEmail = 'Định dạng email liên hệ không hợp lệ!';
    }
    setErrors(stepErrors);
    return Object.keys(stepErrors).length === 0;
  };

  const validatePayment = () => {
    const stepErrors: Record<string, string> = {};
    const cleanNum = cardNumber.replace(/\s+/g, '');
    if (cleanNum.length !== 16) {
      stepErrors.cardNumber = 'Số thẻ phải gồm đúng 16 số!';
    }
    if (!cardName.trim()) {
      stepErrors.cardName = 'Vui lòng điền tên chủ thẻ!';
    }
    if (cardExpiry.length !== 5) {
      stepErrors.cardExpiry = 'Định dạng MM/YY không hợp lệ!';
    } else {
      const parts = cardExpiry.split('/');
      const expMonth = parseInt(parts[0], 10);
      const expYear = parseInt('20' + parts[1], 10);
      if (isNaN(expMonth) || isNaN(expYear) || expMonth < 1 || expMonth > 12) {
        stepErrors.cardExpiry = 'Tháng hết hạn không hợp lệ (01-12)!';
      } else {
        const currentDate = new Date();
        const currentYear = currentDate.getFullYear();
        const currentMonth = currentDate.getMonth() + 1; // 1-indexed

        const expiryMonthCount = expYear * 12 + expMonth;
        const currentMonthCount = currentYear * 12 + currentMonth;

        if (expiryMonthCount - currentMonthCount < 1) {
          stepErrors.cardExpiry = 'Thời hạn hết hạn (MM/YY) phải lớn hơn thời điểm hiện tại ít nhất 1 tháng!';
        }
      }
    }
    if (cardCvv.length < 3) {
      stepErrors.cardCvv = 'Mã CVV gồm 3 hoặc 4 chữ số!';
    }
    setErrors(stepErrors);
    return Object.keys(stepErrors).length === 0;
  };

  const triggerPaymentSubmit = () => {
    if (!validatePayment()) return;

    setIsProcessingPayment(true);
    // Simulate premium secure banking handshake gateway
    setTimeout(() => {
      setIsProcessingPayment(false);
      
      const newBooking: Booking = {
        id: `LHN-${Math.floor(10000 + Math.random() * 90000)}`,
        roomId: room.id,
        roomName: `${roomsCount}x ${room.name} (${bedroomConfig})`,
        roomType: room.type,
        roomPrice: room.price,
        image: room.image,
        checkIn,
        checkOut,
        nights,
        totalGuests: guests,
        originalAmount: originalSubtotal,
        discountAmount: totalDiscount,
        pointsRedeemed: selectedVoucher ? selectedVoucher.discount / 1000 : 0, 
        pointsRedeemedValue: voucherDiscountValue,
        finalAmount: finalPrice,
        earnedPoints: pointsEarned,
        paymentMethod: 'Bảo lãnh bằng Thẻ tín dụng (CHƯA CHARGE)',
        paymentCardLast4: cardNumber.substring(cardNumber.length - 4),
        bookingTime: new Date().toLocaleString('vi-VN'),
        status: 'Upcoming',
        guestName,
        guestPhone,
        guestEmail,
        guestNotes
      };

      setCompletedBooking(newBooking);
      
      // Consume voucher if applied
      if (selectedVoucherId) {
        onUseVoucher(selectedVoucherId);
      }

      onBookingSuccess(newBooking);
      setStep(3);
    }, 2800);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#1A1A1A]/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#FDFCFB] border border-[#1A1A1A]/10 rounded-none w-full max-w-2xl shadow-2xl relative overflow-hidden text-[#1A1A1A] flex flex-col max-h-[92vh]">
        
        {/* Decorative Top Accent line */}
        <div className="h-1 w-full bg-[#C5A059] flex-shrink-0" />

        {/* Modal Header */}
        <div className="p-6 border-b border-[#1A1A1A]/10 flex justify-between items-center bg-[#FDFCFB] flex-shrink-0">
          <div>
            <span className="text-[9px] uppercase tracking-widest text-[#C5A059] font-mono font-bold block">
              Giao dịch trực tuyến l'Horizon an toàn 256-bit SSL
            </span>
            <h2 className="text-xl font-serif italic text-[#1A1A1A] font-normal leading-tight">
              {step === 1 && `Xác nhận: ${room.name}`}
              {step === 2 && 'Cổng thanh toán thẻ'}
              {step === 3 && 'Hoàn tất thủ tục đặt phòng!'}
            </h2>
          </div>
          {step !== 3 && (
            <button
              onClick={onClose}
              className="p-1 px-2 text-[#1A1A1A]/60 hover:text-black transition-all cursor-pointer border border-[#1A1A1A]/10 rounded-none outline-none"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Modal Scrollable Content Container */}
        <div className="overflow-y-auto p-6 space-y-6 flex-1">
          
          {/* STEP 1 SETUP DETAILS */}
          {step === 1 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              
              {/* Short Room Recap strip */}
              <div className="bg-[#F9F7F4] border border-[#1A1A1A]/10 p-4 rounded-none flex gap-4 items-center">
                <img
                  src={room.image}
                  alt={room.name}
                  className="w-20 h-16 object-cover rounded-none border border-[#1A1A1A]/10 bg-[#EAEAEA]"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <h4 className="text-sm font-serif italic text-[#1A1A1A] font-normal">{room.name}</h4>
                  <p className="text-xs text-[#1A1A1A]/60">{room.type} • Tối đa {room.capacity} khách</p>
                  <p className="text-xs font-mono font-bold text-[#C5A059] mt-1">
                    {room.price.toLocaleString()} VNĐ <span className="text-[9px] text-[#1A1A1A]/40 font-medium">/ đêm</span>
                  </p>
                </div>
              </div>

              {/* Grid Date Inputs */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-xs font-serif italic text-[#1A1A1A]/80">
                    Ngày nhận phòng (Check-in)
                  </label>
                  <div className="relative">
                    <input
                      type="date"
                      value={checkIn}
                      onChange={(e) => {
                        const newVal = e.target.value;
                        setCheckIn(newVal);
                        const parts = newVal.split('-');
                        if (parts.length === 3) {
                          const y = parseInt(parts[0], 10);
                          const m = parseInt(parts[1], 10) - 1;
                          const d = parseInt(parts[2], 10);
                          const dateObj = new Date(y, m, d);
                          dateObj.setDate(dateObj.getDate() + 1);
                          const nextY = dateObj.getFullYear();
                          const nextM = String(dateObj.getMonth() + 1).padStart(2, '0');
                          const nextD = String(dateObj.getDate()).padStart(2, '0');
                          setCheckOut(`${nextY}-${nextM}-${nextD}`);
                        }
                      }}
                      min="2026-06-22"
                      className="w-full bg-white border border-[#1A1A1A]/15 focus:border-[#1A1A1A] rounded-none py-2.5 pl-11 pr-4 text-xs text-[#1A1A1A] outline-none transition-all"
                    />
                    <Calendar className="absolute left-3.5 top-3.5 w-4 h-4 text-[#C5A059]" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-serif italic text-[#1A1A1A]/80">
                    Ngày trả phòng (Check-out)
                  </label>
                  <div className="relative">
                    <input
                      type="date"
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      min={checkIn}
                      className="w-full bg-white border border-[#1A1A1A]/15 focus:border-[#1A1A1A] rounded-none py-2.5 pl-11 pr-4 text-xs text-[#1A1A1A] outline-none transition-all"
                    />
                    <Calendar className="absolute left-3.5 top-3.5 w-4 h-4 text-[#C5A059]" />
                  </div>
                </div>
              </div>



              {errors.dates && (
                <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 p-3 rounded-none">{errors.dates}</p>
              )}

              {/* Grid Guests & Voucher Inputs */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Guest counter */}
                <div className="space-y-2">
                  <label className="block text-xs font-serif italic text-[#1A1A1A]/80">
                    Số khách lưu trú
                  </label>
                  <div className="relative">
                    <select
                      value={guests}
                      onChange={(e) => setGuests(parseInt(e.target.value))}
                      className="w-full bg-white border border-[#1A1A1A]/15 focus:border-[#1A1A1A] rounded-none py-2.5 pl-11 pr-4 text-xs text-[#1A1A1A] outline-none transition-all appearance-none cursor-pointer"
                    >
                      {Array.from({ length: room.capacity * roomsCount }, (_, i) => i + 1).map(n => (
                        <option key={n} value={n} className="bg-white text-[#1A1A1A]">{n} người lớn</option>
                      ))}
                    </select>
                    <Users className="absolute left-3.5 top-3.5 w-4 h-4 text-[#C5A059]" />
                  </div>
                  {errors.guests && (
                    <p className="text-[11px] text-rose-600">{errors.guests}</p>
                  )}
                </div>

                {/* Voucher Loyalty Selection */}
                <div className="space-y-2">
                  <label className="block text-xs font-serif italic text-[#1A1A1A]/80">
                    Áp dụng Voucher AP tích lũy
                  </label>
                  <div className="relative">
                    <select
                      value={selectedVoucherId}
                      onChange={(e) => setSelectedVoucherId(e.target.value)}
                      disabled={!member.isLoggedIn || activeRedeemedVouchers.length === 0}
                      className="w-full bg-white border border-[#1A1A1A]/15 focus:border-[#1A1A1A] rounded-none py-2.5 pl-4 pr-10 text-xs text-[#1A1A1A] outline-none transition-all appearance-none cursor-pointer disabled:opacity-50"
                    >
                      <option value="" className="text-[#1A1A1A]/50">Mặc định (Không áp dụng)</option>
                      {activeRedeemedVouchers.map(v => (
                        <option key={v.id} value={v.id} className="text-emerald-700 font-medium">
                          {v.desc.split('giảm giá đặt phòng ')[1] || `Voucher -${v.discount.toLocaleString()} VNĐ`}
                        </option>
                      ))}
                    </select>
                    {!member.isLoggedIn && (
                      <span className="block text-[10px] text-[#1A1A1A]/40 mt-1">Đăng nhập hội viên để sử dụng voucher dặm AP.</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Bedroom count and configuration choices - EXPLICIT user request */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-[#1A1A1A]/5 pt-4">
                {/* Quantity */}
                <div className="space-y-2">
                  <label className="block text-xs font-serif italic text-[#1A1A1A]/80">
                    Số lượng phòng đặt
                  </label>
                  <select
                    value={roomsCount}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      setRoomsCount(val);
                    }}
                    className="w-full bg-white border border-[#1A1A1A]/15 focus:border-[#1A1A1A] rounded-none py-2.5 px-4 text-xs text-[#1A1A1A] outline-none transition-all appearance-none cursor-pointer"
                  >
                    {[1, 2, 3, 4, 5].map((qty) => (
                      <option key={qty} value={qty}>
                        {qty} phòng nghỉ ({room.capacity * qty} khách tối đa)
                      </option>
                    ))}
                  </select>
                  {errors.roomsCount && (
                    <p className="text-[11px] text-rose-600 font-medium mt-1">{errors.roomsCount}</p>
                  )}
                </div>

                {/* Bed Type Selection */}
                <div className="space-y-2">
                  <label className="block text-xs font-serif italic text-[#1A1A1A]/80">
                    Cấu hình phòng ngủ / Loại giường
                  </label>
                  <select
                    value={bedroomConfig}
                    onChange={(e) => setBedroomConfig(e.target.value)}
                    className="w-full bg-white border border-[#1A1A1A]/15 focus:border-[#1A1A1A] rounded-none py-2.5 px-4 text-xs text-[#1A1A1A] outline-none transition-all appearance-none cursor-pointer"
                  >
                    <option value="1 Giường King lớn mẫu hoàng gia">1 Giường King lớn mẫu hoàng gia</option>
                    <option value="2 Giường Đơn Double Suite">2 Giường Đơn Double Suite</option>
                    <option value="Giường phụ trẻ em bổ sung">Yêu cầu thêm giường phụ trẻ em</option>
                  </select>
                </div>
              </div>

              {/* Guest Profile and hold reservation info */}
              <div className="border-t border-[#1A1A1A]/10 pt-4 space-y-4">
                <h3 className="text-xs uppercase tracking-widest font-bold text-[#C5A059] flex items-center gap-1.5 font-sans">
                  <span>✍ THÔNG TIN NGƯỜI ĐẶT ĐỂ GIỮ PHÒNG nghỉ</span>
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Full Name */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-serif italic text-[#1A1A1A]/80">
                      Họ tên người lưu trú <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="text"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="Trần Chánh Trung"
                      className="w-full bg-white border border-[#1A1A1A]/15 focus:border-[#1A1A1A] rounded-none py-2.5 px-4 text-xs text-[#1A1A1A] placeholder-[#1A1A1A]/30 outline-none transition-all"
                    />
                    {errors.guestName && <p className="text-[10px] text-rose-600 mt-1">{errors.guestName}</p>}
                  </div>

                  {/* Phone */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-serif italic text-[#1A1A1A]/80">
                      Số điện thoại di động <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="tel"
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      placeholder="0901234567"
                      className="w-full bg-white border border-[#1A1A1A]/15 focus:border-[#1A1A1A] rounded-none py-2.5 px-4 text-xs text-[#1A1A1A] placeholder-[#1A1A1A]/30 outline-none transition-all"
                    />
                    {errors.guestPhone && <p className="text-[10px] text-rose-600 mt-1">{errors.guestPhone}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Email */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-serif italic text-[#1A1A1A]/80">
                      Hòm thư điện tử (Email) <span className="text-rose-600">*</span>
                    </label>
                    <input
                      type="email"
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                      placeholder="tranchanhtrung@gmail.com"
                      className="w-full bg-white border border-[#1A1A1A]/15 focus:border-[#1A1A1A] rounded-none py-2.5 px-4 text-xs text-[#1A1A1A] placeholder-[#1A1A1A]/30 outline-none transition-all"
                    />
                    {errors.guestEmail && <p className="text-[10px] text-rose-600 mt-1">{errors.guestEmail}</p>}
                  </div>

                  {/* Notes */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-serif italic text-[#1A1A1A]/80">
                      Ghi chú đặc biệt / Yêu cầu riêng
                    </label>
                    <input
                      type="text"
                      value={guestNotes}
                      onChange={(e) => setGuestNotes(e.target.value)}
                      placeholder="Ví dụ: Phòng không hút thuốc, tầng cao, hướng bể bơi..."
                      className="w-full bg-white border border-[#1A1A1A]/15 focus:border-[#1A1A1A] rounded-none py-2.5 px-4 text-xs text-[#1A1A1A] placeholder-[#1A1A1A]/30 outline-none transition-all"
                    />
                  </div>
                </div>

                {/* Cancellation Policy and Guarantee info block */}
                <div className="p-4 bg-amber-500/5 border border-amber-500/20 rounded-none text-[11px] text-[#1A1A1A]/80 space-y-1.5">
                  <p className="font-bold flex items-center gap-1.5 text-[#C5A059] uppercase tracking-wider font-sans">
                    <span>⚜ ĐIỀU KIỆN HỦY PHÒNG & CHÍNH SÁCH BẢO LÃNH</span>
                  </p>
                  <p className="font-light leading-relaxed">
                    • <strong>Miễn phí hủy phòng:</strong> Quý khách được quyền hủy phòng miễn phí trước 14:00 ngày nhận phòng tối thiểu 24 giờ.
                  </p>
                  <p className="font-light leading-relaxed font-sans text-[#1A1A1A]/60">
                    • <strong>Đảm bảo giữ chỗ (Guarantee):</strong> Hệ thống yêu cầu thông tin thẻ tín dụng hợp lệ chỉ để giữ phòng, <strong>cam kết CHƯA trừ tiền</strong> khỏi ví tài khoản lúc này. Quý khách vui lòng thanh toán trực tiếp tại khách sạn khi làm thủ tục Check-in.
                  </p>
                </div>
              </div>

              {/* Price Calculation details list */}
              <div className="bg-[#F9F7F4] border border-[#1A1A1A]/10 p-6 rounded-none space-y-4">
                <h3 className="text-xs uppercase tracking-widest font-bold text-[#1A1A1A]/50 border-b border-[#1A1A1A]/10 pb-2">
                  Tóm tắt hóa đơn tạm tính ({nights} đêm)
                </h3>
                
                <div className="space-y-3 text-xs leading-relaxed">
                  <div className="flex justify-between text-[#1A1A1A]/80">
                    <span>Thành tiền phòng ({room.price.toLocaleString()}đ x {nights} đêm):</span>
                    <span className="font-mono font-medium">{originalSubtotal.toLocaleString()}đ</span>
                  </div>

                  {/* Loyalty discount if valid */}
                  {member.isLoggedIn && loyaltyDiscountValue > 0 && (
                    <div className="flex justify-between text-emerald-800 font-medium">
                      <span className="flex items-center space-x-1">
                        <Award className="w-3.5 h-3.5 text-[#C5A059]" />
                        <span>Giảm đặc quyền cấp {member.tier} (-{activeTier.discountRate * 100}%):</span>
                      </span>
                      <span className="font-mono">-{loyaltyDiscountValue.toLocaleString()} VNĐ</span>
                    </div>
                  )}

                  {/* Voucher discount reduction */}
                  {selectedVoucher && (
                    <div className="flex justify-between text-emerald-800 font-medium">
                      <span>Khấu trừ voucher AP đã đổi:</span>
                      <span className="font-mono">-{voucherDiscountValue.toLocaleString()} VNĐ</span>
                    </div>
                  )}

                  <div className="border-t border-[#1A1A1A]/10 pt-3 flex justify-between items-end">
                    <span className="text-xs uppercase tracking-wider font-bold text-[#1A1A1A]/75">Tổng chi phí thực chi:</span>
                    <span className="text-2xl font-serif italic text-[#1A1A1A]">
                      {finalPrice.toLocaleString()} VNĐ
                    </span>
                  </div>
                </div>

                {/* Loyalty points earn promotion */}
                <div className="bg-white border border-[#C5A059]/20 p-3.5 rounded-none flex items-center justify-between text-xs">
                  <span className="text-[#1A1A1A]/75">✨ Tích lũy dặm AP nhận được cho hội viên:</span>
                  <span className="text-[#C5A059] font-extrabold font-mono text-sm">+{pointsEarned} AP</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-[#1A1A1A]/10 flex justify-end space-x-3 flex-shrink-0">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-3 rounded-none border border-[#1A1A1A]/15 text-xs uppercase tracking-widest font-semibold hover:bg-[#1A1A1A]/5 transition-all cursor-pointer"
                >
                  Đóng lại
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (validateStep1()) setStep(2);
                  }}
                  className="px-6 py-3 bg-[#1A1A1A] text-white text-xs uppercase tracking-widest font-semibold hover:bg-[#C5A059] transition-all rounded-none cursor-pointer"
                >
                  Xác nhận đặt phòng
                </button>
              </div>

            </div>
          )}

          {/* STEP 2 ONLINE PAYMENT SYSTEM MOCKUP */}
          {step === 2 && (
            <div className="space-y-6 animate-in fade-in duration-200">
              
              {/* BACK TO DETAIL TRIGGER */}
              <button
                onClick={() => setStep(1)}
                className="text-xs text-[#1A1A1A]/60 hover:text-black transition-colors flex items-center space-x-1 outline-none mb-1 cursor-pointer"
              >
                <span>&larr; Quay lại căn chỉnh ngày đặt</span>
              </button>

              {/* Visual Credit Card Preview */}
              <div className="flex justify-center select-none py-2">
                <div
                  className={`w-full max-w-[340px] aspect-[1.58/1] rounded-none p-6 border relative transition-all duration-300 shadow-lg ${
                    cardFocused
                      ? 'bg-[#1A1A1A] border-[#C5A059] text-white'
                      : 'bg-[#F9F7F4] border-[#1A1A1A]/15 text-[#1A1A1A]'
                  }`}
                >
                  <div className="flex flex-col justify-between h-full">
                    <div className="flex justify-between items-start">
                      <div className="flex flex-col">
                        <span className="text-[7px] font-mono tracking-widest opacity-60 uppercase">
                          L'HORIZON SECURE
                        </span>
                        <span className="text-[9px] font-bold text-[#C5A059] tracking-wider uppercase">
                          EXPRESS CHECKOUT
                        </span>
                      </div>
                      
                      {/* Brand logos */}
                      <span className="text-xs font-bold font-mono tracking-widest italic opacity-85">
                        VISA / MC
                      </span>
                    </div>

                    {/* Number block */}
                    <div className="my-1">
                      <span className="text-lg font-mono tracking-widest font-medium">
                        {cardNumber || '•••• •••• •••• ••••'}
                      </span>
                    </div>

                    <div className="flex justify-between items-end">
                      <div>
                        <span className="block text-[7px] opacity-40 uppercase">CHỦ THẺ</span>
                        <span className="block text-[11px] font-mono font-semibold uppercase tracking-wider">
                          {cardName || 'NGUYEN VAN A'}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="block text-[7px] opacity-40 uppercase">HẠN DÙNG</span>
                        <span className="block text-[11px] font-mono">
                          {cardExpiry || 'MM/YY'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Guarantee & Secure statement explicitly matching user request */}
              <div className="bg-[#FFFDF9] border border-[#C5A059]/30 p-5 rounded-none text-xs text-[#1A1A1A]/85 space-y-2">
                <div className="flex items-center space-x-2 text-[#C5A059] font-bold uppercase tracking-wider">
                  <ShieldCheck className="w-5 h-5" />
                  <span>XÁC THỰC THẺ TÍN DỤNG BẢO LÃNH (GUARANTEE - CHƯA CHARGE)</span>
                </div>
                <p className="leading-relaxed font-light">
                  Hệ thống bảo mật L'Horizon yêu cầu thông tin thẻ tín dụng hợp lệ chỉ để <strong>bảo lãnh vị trí phòng ngủ</strong> của quý khách. Chúng tôi <strong>cam kết CHƯA trừ tiền</strong> khỏi tài khoản của quý khách tại thời điểm này.
                </p>
                <div className="border-t border-[#1A1A1A]/10 pt-2 flex items-center justify-between text-[11px] font-medium text-[#1A1A1A]/60">
                  <span>Trực thực chi lúc này: <strong>0 VNĐ</strong></span>
                  <span>Tổng tiền thanh toán sau tại ks: <strong className="text-[#1A1A1A] font-mono">{finalPrice.toLocaleString()} VNĐ</strong></span>
                </div>
              </div>

              {/* Card Form inputs */}
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-serif italic text-[#1A1A1A]/80">
                    Số tài khoản thẻ (16 chữ số)
                  </label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={handleCardNumberChange}
                    onFocus={() => setCardFocused(true)}
                    onBlur={() => setCardFocused(false)}
                    placeholder="4000 1234 5678 9010"
                    className="w-full bg-white border border-[#1A1A1A]/15 focus:border-[#1A1A1A] rounded-none py-2.5 px-4 text-xs font-mono placeholder-[#1A1A1A]/30 outline-none transition-all"
                  />
                  {errors.cardNumber && (
                    <p className="text-[11px] text-rose-600">{errors.cardNumber}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-serif italic text-[#1A1A1A]/80">
                    Họ và tên ghi trên thẻ (Không dấu)
                  </label>
                  <input
                    type="text"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    placeholder="NGUYEN VAN A"
                    className="w-full bg-white border border-[#1A1A1A]/15 focus:border-[#1A1A1A] rounded-none py-2.5 px-4 text-xs uppercase placeholder-[#1A1A1A]/30 outline-none transition-all"
                  />
                  {errors.cardName && (
                    <p className="text-[11px] text-rose-600">{errors.cardName}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-serif italic text-[#1A1A1A]/80">
                      Thời hạn hết hạn (MM/YY)
                    </label>
                    <input
                      type="text"
                      value={cardExpiry}
                      onChange={handleExpiryChange}
                      placeholder="12/28"
                      maxLength={5}
                      className="w-full bg-white border border-[#1A1A1A]/15 focus:border-[#1A1A1A] rounded-none py-2.5 px-4 text-xs font-mono placeholder-[#1A1A1A]/30 outline-none transition-all"
                    />
                    {errors.cardExpiry && (
                      <p className="text-[11px] text-rose-600">{errors.cardExpiry}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-serif italic text-[#1A1A1A]/80">
                      Mã bảo mật CVV
                    </label>
                    <input
                      type="password"
                      value={cardCvv}
                      onChange={(e) => {
                        const val = e.target.value.replace(/[^0-9]/g, '');
                        if (val.length <= 4) setCardCvv(val);
                      }}
                      placeholder="•••"
                      maxLength={4}
                      className="w-full bg-white border border-[#1A1A1A]/15 focus:border-[#1A1A1A] rounded-none py-2.5 px-4 text-xs font-mono placeholder-[#1A1A1A]/30 outline-none transition-all"
                    />
                    {errors.cardCvv && (
                      <p className="text-[11px] text-rose-600">{errors.cardCvv}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Action and secure indicators */}
              <div className="pt-4 border-t border-[#1A1A1A]/10 flex items-center justify-between">
                <span className="text-[9px] text-[#1A1A1A]/50 font-mono tracking-wider uppercase">
                  ✔ SECURE CONNECTION ESTABLISHED
                </span>

                <div className="flex space-x-3">
                  <button
                    disabled={isProcessingPayment}
                    onClick={() => setStep(1)}
                    className="px-5 py-2.5 rounded-none border border-[#1A1A1A]/15 text-xs opacity-75 hover:opacity-100 cursor-pointer disabled:opacity-50 font-semibold uppercase tracking-wider"
                  >
                    Quay lại
                  </button>
                  <button
                    disabled={isProcessingPayment}
                    onClick={triggerPaymentSubmit}
                    className="px-6 py-2.5 bg-[#1A1A1A] text-white text-xs uppercase tracking-widest font-semibold hover:bg-[#C5A059] transition-all rounded-none cursor-pointer flex items-center space-x-2"
                  >
                    {isProcessingPayment ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin text-white" />
                        <span>Đang xử lý...</span>
                      </>
                    ) : (
                      <>
                        <span>Xác nhận đặt phòng</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

            </div>
          )}

          {/* STEP 3 SUCCESS CONFIRMATION & INVOICE */}
          {step === 3 && completedBooking && (
            <div className="space-y-6 text-center animate-in fade-in zoom-in-95 duration-400">
              
              {/* Splash Check icon */}
              <div className="flex flex-col items-center space-y-4">
                <div className="w-16 h-16 bg-[#C5A059]/10 border border-[#C5A059]/25 p-4 rounded-full flex items-center justify-center text-[#C5A059]">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-serif italic text-[#1A1A1A] font-normal">
                  Kỳ nghỉ dưỡng của bạn đã sẵn sàng!
                </h3>
                <p className="text-xs text-[#1A1A1A]/70 max-w-md leading-relaxed font-light">
                  Hệ thống đã tự động gửi thư <strong>Xác nhận đặt phòng chi tiết</strong> đến địa chỉ email của quý khách (<strong>{completedBooking.guestEmail}</strong>) và bộ phận <strong>Reservation của khách sạn</strong> để sẵn sàng phục vụ chu đáo nhất. Quý khách có thể xem hộp thư lưu trữ mô phỏng tức thời trong mục <strong>Cài Đặt Hệ Thống</strong>.
                </p>
              </div>

              {/* Invoice slip layout */}
              <div className="bg-[#F9F7F4] border border-[#1A1A1A]/10 p-6 rounded-none space-y-4 text-left font-mono text-xs">
                <div className="flex justify-between items-center border-b border-dashed border-[#1A1A1A]/15 pb-3">
                  <span className="text-[10px] text-[#1A1A1A]/40 uppercase tracking-widest">Mã số biên lai</span>
                  <span className="text-sm font-bold text-[#1A1A1A]">{completedBooking.id}</span>
                </div>

                <div className="space-y-2.5 border-b border-dashed border-[#1A1A1A]/15 pb-3 text-[#1A1A1A]/80">
                  <div className="flex justify-between">
                    <span>Phòng nghỉ dưỡng:</span>
                    <span className="text-[#1A1A1A] font-sans font-semibold text-right">{completedBooking.roomName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Thời gian lưu trú:</span>
                    <span className="text-[#1A1A1A]">{completedBooking.nights} đêm ({completedBooking.checkIn} đến {completedBooking.checkOut})</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Số lượng khách:</span>
                    <span className="text-[#1A1A1A]">{completedBooking.totalGuests} người lớn</span>
                  </div>
                  <div className="flex justify-between border-t border-[#1A1A1A]/5 pt-2 text-[11px]">
                    <span>Họ tên khách:</span>
                    <span className="text-[#1A1A1A] font-semibold">{guestName}</span>
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span>Số điện thoại:</span>
                    <span className="text-[#1A1A1A]">{guestPhone}</span>
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span>Email liên hệ:</span>
                    <span className="text-[#1A1A1A] break-all">{guestEmail}</span>
                  </div>
                  {guestNotes.trim() && (
                    <div className="flex justify-between text-[11px]">
                      <span>Ghi chú riêng:</span>
                      <span className="text-[#1A1A1A] italic">"{guestNotes}"</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-[#1A1A1A]/5 pt-2">
                    <span>Trạng thái bảo lãnh:</span>
                    <span className="text-amber-800 font-bold uppercase text-[10px]">Đã nhận (Chưa charge thẻ)</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tài khoản giữ chỗ:</span>
                    <span className="text-[#1A1A1A]">Visa **** {completedBooking.paymentCardLast4}</span>
                  </div>
                </div>

                <div className="space-y-2.5 text-[#1A1A1A]/85">
                  <div className="flex justify-between">
                    <span>Giá phí gốc:</span>
                    <span>{completedBooking.originalAmount.toLocaleString()} VNĐ</span>
                  </div>
                  {completedBooking.discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-800 font-medium">
                      <span>Chiết khấu ưu đãi dặm:</span>
                      <span>-{completedBooking.discountAmount.toLocaleString()} VNĐ</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-[#1A1A1A]/10 pt-2.5 text-xs font-bold text-[#1A1A1A]">
                    <span>Tổng hóa đơn thực nộp:</span>
                    <span className="text-[#C5A059] text-sm">{completedBooking.finalAmount.toLocaleString()} VNĐ</span>
                  </div>
                </div>

                {/* Point addition confirmation banner */}
                <div className="bg-white border border-emerald-500/10 px-4 py-3 rounded-none flex items-center justify-between font-sans text-xs">
                  <span className="text-emerald-800 font-medium font-serif italic">Đã cộng vào quỹ AP hội viên:</span>
                  <span className="text-emerald-700 font-extrabold font-mono">+{completedBooking.earnedPoints} AP</span>
                </div>
              </div>

              {/* Close CTAs */}
              <div className="pt-4 flex justify-center">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-8 py-3.5 bg-[#1A1A1A] text-white text-xs uppercase tracking-widest font-semibold rounded-none hover:bg-[#C5A059] transition-all cursor-pointer"
                >
                  Trở lại Trang chính
                </button>
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
}

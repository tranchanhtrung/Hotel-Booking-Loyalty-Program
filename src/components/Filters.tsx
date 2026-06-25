import React, { useEffect, useState } from 'react';
import { Calendar, Clock, CheckCircle2 } from 'lucide-react';
import { Room, Booking } from '../types';

interface FiltersProps {
  checkIn: string;
  checkOut: string;
  onCheckInChange: (val: string) => void;
  onCheckOutChange: (val: string) => void;
  totalAvailableCount: number;
  rooms: Room[];
  bookings: Booking[];
}

export default function Filters({
  checkIn,
  checkOut,
  onCheckInChange,
  onCheckOutChange,
  totalAvailableCount,
  rooms,
  bookings,
}: FiltersProps) {
  const [nights, setNights] = useState(3);
  const [dateError, setDateError] = useState('');
  const [dailyAvailability, setDailyAvailability] = useState<Array<{ date: string; formattedDate: string; formattedDay: string; available: number }>>([]);

  useEffect(() => {
    const d1 = new Date(checkIn);
    const d2 = new Date(checkOut);
    const diff = d2.getTime() - d1.getTime();
    const calculatedNights = Math.ceil(diff / (1000 * 60 * 60 * 24));
    if (calculatedNights > 0) {
      setNights(calculatedNights);
      setDateError('');
    } else {
      setNights(0);
      setDateError('⚠️ Ngày trả phòng phải sau ngày nhận phòng ít nhất 1 ngày.');
    }
  }, [checkIn, checkOut]);

  useEffect(() => {
    if (!rooms || !bookings) return;
    const list = [];
    const baseDate = checkIn ? new Date(checkIn) : new Date();
    
    // Check next 7 days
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

      // Calculate total available rooms across all non-OutOfOrder room categories on this date
      let totalAvailable = 0;
      rooms.forEach(room => {
        if (room.isOutOfOrder) return;
        const capacity = room.quantity ?? 10;
        const booked = bookings.filter(b => {
          return b.roomId === room.id && 
                 b.status !== 'Cancelled' && 
                 dateStr >= b.checkIn && 
                 dateStr < b.checkOut;
        }).length;
        totalAvailable += Math.max(0, capacity - booked);
      });

      list.push({
        date: dateStr,
        formattedDate,
        formattedDay,
        available: totalAvailable
      });
    }
    setDailyAvailability(list);
  }, [checkIn, rooms, bookings]);

  return (
    <div className="bg-[#FDFCFB] border border-[#1A1A1A]/10 text-[#1A1A1A] p-6 md:p-8 rounded-none shadow-sm space-y-6">
      
      {/* Selector Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-[#1A1A1A]/5 pb-5">
        <div>
          <span className="text-[10px] uppercase tracking-widest text-[#C5A059] font-mono font-bold block mb-1">
            ⚜ KHÁM PHÁ KHÔNG GIAN THƯỢNG LƯU
          </span>
          <h2 className="text-xl font-serif italic text-[#1A1A1A] font-normal">
            Chọn lịch trình lưu trú của quý khách
          </h2>
          <p className="text-xs text-[#1A1A1A]/50 font-light mt-1">
            Hệ thống tự động đồng bộ giá ưu đãi hội viên và lọc danh mục phòng trống thực tế theo thời gian thực.
          </p>
        </div>

        {/* Dynamic availability summary badge */}
        <div className="bg-[#F9F7F4] border border-[#C5A059]/30 px-4 py-2.5 flex items-center space-x-2.5">
          <CheckCircle2 className="w-4 h-4 text-[#C5A059]" />
          <div>
            <span className="block text-[11px] font-bold text-[#1A1A1A]/80 leading-tight">
              Còn trống {totalAvailableCount} / 10 hạng phòng
            </span>
            <span className="block text-[9px] text-[#C5A059]/80 font-serif italic leading-none mt-0.5">
              Thời điểm lý tưởng để đặt chỗ giữ hạt
            </span>
          </div>
        </div>
      </div>

      {/* Date fields grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-end">
        
        {/* Check-In Picker */}
        <div className="space-y-2">
          <label className="block text-xs font-serif italic text-[#1A1A1A]/80 flex items-center justify-between">
            <span>Ngày nhận phòng (Check-in)</span>
            <span className="text-[10px] text-emerald-700 font-sans tracking-wide">Giờ nhận: 14:00</span>
          </label>
          <div className="relative">
            <input
              type="date"
              value={checkIn}
              min="2026-06-22"
              onChange={(e) => {
                const newVal = e.target.value;
                onCheckInChange(newVal);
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
                  onCheckOutChange(`${nextY}-${nextM}-${nextD}`);
                }
              }}
              className="w-full bg-[#FDFCFB] border border-[#1A1A1A]/20 focus:border-[#C5A059] rounded-none py-2.5 pl-11 pr-4 text-xs font-mono text-[#1A1A1A] outline-none transition-all"
            />
            <Calendar className="absolute left-3.5 top-3.5 w-4 h-4 text-[#C5A059]" />
          </div>
        </div>

        {/* Check-Out Picker */}
        <div className="space-y-2">
          <label className="block text-xs font-serif italic text-[#1A1A1A]/80 flex items-center justify-between">
            <span>Ngày trả phòng (Check-out)</span>
            <span className="text-[10px] text-emerald-700 font-sans tracking-wide">Giờ trả: 12:00</span>
          </label>
          <div className="relative">
            <input
              type="date"
              value={checkOut}
              min={checkIn || "2026-06-22"}
              onChange={(e) => onCheckOutChange(e.target.value)}
              className="w-full bg-[#FDFCFB] border border-[#1A1A1A]/20 focus:border-[#C5A059] rounded-none py-2.5 pl-11 pr-4 text-xs font-mono text-[#1A1A1A] outline-none transition-all"
            />
            <Calendar className="absolute left-3.5 top-3.5 w-4 h-4 text-[#C5A059]" />
          </div>
        </div>

        {/* Summary nights display card */}
        <div className="bg-[#F9F7F4] border border-[#1A1A1A]/10 p-3 h-[46px] flex items-center justify-between px-4">
          <div className="flex items-center space-x-2.5">
            <Clock className="w-4 h-4 text-[#C5A059]" />
            <span className="text-xs font-serif italic text-[#1A1A1A]/70">Tổng thời gian:</span>
          </div>
          <span className="text-sm font-sans font-extrabold text-[#1A1A1A] tracking-wider uppercase">
            {nights > 0 ? `${nights} đêm lưu trú` : 'Vô hiệu'}
          </span>
        </div>

      </div>



      {dateError && (
        <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200/50 p-3 rounded-none">
          {dateError}
        </p>
      )}

    </div>
  );
}

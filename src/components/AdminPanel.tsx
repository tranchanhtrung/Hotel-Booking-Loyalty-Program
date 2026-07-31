import React, { useState, useEffect } from 'react';
import { Room, Member, Booking, LoyaltyTier } from '../types';
import { 
  Building2, 
  BedDouble, 
  Scale, 
  Tag, 
  Users, 
  Plus, 
  Trash2, 
  Edit3, 
  Save, 
  CheckCircle2, 
  Image, 
  Coins, 
  Clock, 
  Briefcase,
  Layers,
  Sparkles,
  Search,
  Check,
  AlertCircle,
  Mail,
  Send,
  Calendar,
  Award,
  RotateCcw,
  Crown
} from 'lucide-react';
import { ALL_AMENITIES, LOYALTY_TIERS } from '../data';
import { getBookingStatus, getStatusBadgeInfo, getTodayDateString, EffectiveBookingStatus } from '../utils';

interface AdminPanelProps {
  rooms: Room[];
  onUpdateRooms: (updatedRooms: Room[]) => void;
  members: Member[];
  onUpdateMembers: (updatedMembers: Member[]) => void;
  bookings: Booking[];
  onCancelBooking: (bookingId: string) => void;
  onUpdateBookings: (updatedBookings: Booking[]) => void;
  hotelInfo: {
    name: string;
    tagline: string;
    description: string;
    address: string;
    coverImage: string;
  };
  onUpdateHotelInfo: (info: any) => void;
  systemRules: {
    checkInTime: string;
    checkOutTime: string;
    cancellationPolicy: string;
    depositPolicy: string;
    petPolicy: string;
  };
  onUpdateSystemRules: (rules: any) => void;
  promotions: Array<{ id: string; code: string; desc: string; rate: number; active: boolean }>;
  onUpdatePromotions: (promos: any[]) => void;
  loyaltyTiers?: LoyaltyTier[];
  onUpdateLoyaltyTiers?: (updatedTiers: LoyaltyTier[]) => void;

  // Settings & Email configurations moved down to Resort Info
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

export default function AdminPanel({
  rooms,
  onUpdateRooms,
  members,
  onUpdateMembers,
  bookings,
  onCancelBooking,
  onUpdateBookings,
  hotelInfo,
  onUpdateHotelInfo,
  systemRules,
  onUpdateSystemRules,
  promotions,
  onUpdatePromotions,
  reservationEmail,
  onReservationEmailChange,
  emailLogs,
  onClearLogs,
  loyaltyTiers,
  onUpdateLoyaltyTiers
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<'info' | 'rooms' | 'rules' | 'promos' | 'members' | 'bookings' | 'settings' | 'tiers'>('info');
  const [successMessage, setSuccessMessage] = useState('');

  const currentLoyaltyTiers = loyaltyTiers && loyaltyTiers.length > 0 ? loyaltyTiers : LOYALTY_TIERS;
  const [tiersForm, setTiersForm] = useState<LoyaltyTier[]>(currentLoyaltyTiers);

  useEffect(() => {
    if (loyaltyTiers && loyaltyTiers.length > 0) {
      setTiersForm(loyaltyTiers);
    }
  }, [loyaltyTiers]);

  const handleSaveTiers = () => {
    if (onUpdateLoyaltyTiers) {
      onUpdateLoyaltyTiers(tiersForm);
    }
    triggerToast('Đã lưu và cập nhật quy chế bậc hội viên cùng tỷ lệ giảm giá phòng thành công!');
  };

  const handleResetTiers = () => {
    if (confirm('Bạn có chắc chắn muốn khôi phục tỷ lệ chiết khấu và quy chế hội viên về mặc định ban đầu của tập đoàn?')) {
      setTiersForm(LOYALTY_TIERS);
      if (onUpdateLoyaltyTiers) {
        onUpdateLoyaltyTiers(LOYALTY_TIERS);
      }
      triggerToast('Đã khôi phục các bậc hội viên về quy chuẩn mặc định!');
    }
  };

  // Email Config State (moved down to resort info)
  const [emailInput, setEmailInput] = useState(reservationEmail);
  const [emailSuccessMsg, setEmailSuccessMsg] = useState('');

  // Editing states
  const [editingRoomId, setEditingRoomId] = useState<string | null>(null);
  const [roomEditForm, setRoomEditForm] = useState<Partial<Room>>({});
  const [showAddRoom, setShowAddRoom] = useState(false);

  // General info state
  const [infoForm, setInfoForm] = useState(hotelInfo);
  // Rules state
  const [rulesForm, setRulesForm] = useState(systemRules);

  // New promotion state
  const [newPromoCode, setNewPromoCode] = useState('');
  const [newPromoDesc, setNewPromoDesc] = useState('');
  const [newPromoRate, setNewPromoRate] = useState(10);

  // Member management state
  const [searchMemberQuery, setSearchMemberQuery] = useState('');
  const [editingMemberEmail, setEditingMemberEmail] = useState<string | null>(null);
  const [memberPointsInput, setMemberPointsInput] = useState<number>(0);

  // Bookings management state
  const [searchBookingQuery, setSearchBookingQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Upcoming' | 'Completed' | 'No show' | 'Cancelled'>('All');

  // Multi-day inventory date lookup check
  const [lookupDate, setLookupDate] = useState<string>(() => {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  });

  const triggerToast = (msg: string) => {
    setSuccessMessage(msg);
    setTimeout(() => {
      setSuccessMessage('');
    }, 4000);
  };

  const handleSaveEmail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim()) {
      alert('Vui lòng nhập địa chỉ email hợp lệ!');
      return;
    }
    onReservationEmailChange(emailInput.trim());
    setEmailSuccessMsg('Cập nhật địa chỉ email nhận đặt phòng của khách sạn thành công!');
    setTimeout(() => setEmailSuccessMsg(''), 4000);
  };

  // 1. General Info Handlers
  const handleSaveInfo = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateHotelInfo(infoForm);
    triggerToast('Đã cập nhật thông tin giới thiệu của resort thành công!');
  };

  // 2. Room CRUD Handlers
  const handleStartEditRoom = (room: Room) => {
    setEditingRoomId(room.id);
    setRoomEditForm({ ...room });
  };

  const handleSaveRoomEdit = () => {
    if (!roomEditForm.name || !roomEditForm.price) {
      alert('Vui lòng nhập đầy đủ tên và giá phòng!');
      return;
    }
    const updated = rooms.map(r => r.id === editingRoomId ? { ...r, ...roomEditForm } as Room : r);
    onUpdateRooms(updated);
    setEditingRoomId(null);
    setRoomEditForm({});
    triggerToast('Đã lưu các thay đổi của hạng phòng thành công!');
  };

  const handleDeleteRoom = (roomId: string) => {
    if (confirm('Bạn có thực sự chắc chắn muốn xoá hạng phòng này khỏi cơ sở dữ liệu khách sạn?')) {
      const updated = rooms.filter(r => r.id !== roomId);
      onUpdateRooms(updated);
      triggerToast('Đã xoá hạng phòng thành công!');
    }
  };

  const handleAddRoomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomEditForm.name || !roomEditForm.price || !roomEditForm.type) {
      alert('Vui lòng điền đủ tên, loại và giá phòng!');
      return;
    }
    const newRoom: Room = {
      id: `room-${Date.now()}`,
      name: roomEditForm.name,
      type: roomEditForm.type,
      price: Number(roomEditForm.price),
      rating: 5.0,
      reviewsCount: 1,
      image: roomEditForm.image || 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=800&q=80',
      beds: roomEditForm.beds || '1 giường đôi lớn',
      capacity: Number(roomEditForm.capacity) || 2,
      size: Number(roomEditForm.size) || 35,
      amenities: roomEditForm.amenities || ['wifi', 'ac', 'tv'],
      description: roomEditForm.description || 'Hạng phòng nghỉ dưỡng mới được khai thác.',
      quantity: Number(roomEditForm.quantity) || 10
    };

    onUpdateRooms([...rooms, newRoom]);
    setShowAddRoom(false);
    setRoomEditForm({});
    triggerToast('Đã khởi tạo và mở bán hạng phòng mới thành công!');
  };

  const toggleAmenityInForm = (amenityId: string) => {
    const currentList = roomEditForm.amenities || [];
    if (currentList.includes(amenityId)) {
      setRoomEditForm({
        ...roomEditForm,
        amenities: currentList.filter(id => id !== amenityId)
      });
    } else {
      setRoomEditForm({
        ...roomEditForm,
        amenities: [...currentList, amenityId]
      });
    }
  };

  // 3. Rules Handlers
  const handleSaveRules = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSystemRules(rulesForm);
    triggerToast('Đã cập nhật các quy định và chính sách hoạt động của resort!');
  };

  // 4. Promo Handlers
  const handleAddPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPromoCode.trim() || !newPromoDesc.trim()) {
      alert('Vui lòng nhập mã và mô tả chương trình ưu đãi!');
      return;
    }
    const newPromotion = {
      id: `promo-${Date.now()}`,
      code: newPromoCode.trim().toUpperCase(),
      desc: newPromoDesc.trim(),
      rate: Number(newPromoRate) / 100,
      active: true
    };
    onUpdatePromotions([...promotions, newPromotion]);
    setNewPromoCode('');
    setNewPromoDesc('');
    setNewPromoRate(10);
    triggerToast(`Đã phát hành thành công chương trình ưu đãi ${newPromotion.code}!`);
  };

  const togglePromoStatus = (promoId: string) => {
    const updated = promotions.map(p => p.id === promoId ? { ...p, active: !p.active } : p);
    onUpdatePromotions(updated);
    triggerToast('Cập nhật trạng thái kích hoạt ưu đãi thành công!');
  };

  const handleDeletePromo = (promoId: string) => {
    if (confirm('Bạn có muốn hủy bỏ chương trình khuyến mãi này?')) {
      const updated = promotions.filter(p => p.id !== promoId);
      onUpdatePromotions(updated);
      triggerToast('Đã hủy bỏ chương trình khuyến mãi.');
    }
  };

  // 5. Member Handlers
  const handleUpdateMemberPoints = (email: string) => {
    const sortedTiers = [...currentLoyaltyTiers].sort((a, b) => a.minPoints - b.minPoints);
    let newTier: any = 'Standard';
    for (const t of sortedTiers) {
      if (memberPointsInput >= t.minPoints) {
        newTier = t.name;
      }
    }

    const updated = members.map(m => {
      if (m.email === email) {
        return {
          ...m,
          points: memberPointsInput,
          tier: newTier
        };
      }
      return m;
    });
    onUpdateMembers(updated);
    setEditingMemberEmail(null);
    triggerToast('Đã điều chỉnh điểm tích lũy và cập nhật bậc hạng hội viên thành công!');
  };

  const filteredMembers = members.filter(m => 
    m.fullName.toLowerCase().includes(searchMemberQuery.toLowerCase()) || 
    m.email.toLowerCase().includes(searchMemberQuery.toLowerCase()) || 
    m.phone.includes(searchMemberQuery)
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Premium Dashboard Header Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 p-8 sm:p-12">
        <div className="absolute inset-0 bg-cover bg-center opacity-10" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=80')" }} />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
        
        <div className="relative flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <span className="text-xs font-bold font-mono text-amber-500 uppercase tracking-widest block flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              ⚜ KHU VỰC ĐIỀU HÀNH &amp; THIẾT LẬP CỦA KHÁCH SẠN
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white font-sans">
              Trình Quản Trị Khách Sạn <br />
              <span className="bg-gradient-to-r from-amber-400 via-amber-200 to-yellow-500 bg-clip-text text-transparent">
                L'Horizon VIP Suite Management
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-light">
              Phân hệ thiết lập nội bộ dành cho Chủ đầu tư và Ban giám đốc khách sạn. Khai báo thông tin phòng trống, quản lý thành viên, quy chế đón tiếp, và kích hoạt coupon khuyến mãi.
            </p>
          </div>
          
          <div className="px-5 py-3 bg-[#1A1A1A] border border-amber-500/20 text-white font-mono text-xs flex items-center gap-2 font-bold shrink-0">
            <Clock className="w-4 h-4 text-amber-500" />
            <span>ROLE: HOTEL ADMINISTRATOR OFFICE</span>
          </div>
        </div>
      </div>

      {successMessage && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs sm:text-sm flex items-center gap-2.5 rounded-none animate-bounce shadow-md">
          <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400" />
          <span className="font-medium">{successMessage}</span>
        </div>
      )}

      {/* Admin Tab Layout controller */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        
        {/* Navigation panel */}
        <div className="lg:col-span-1 space-y-2">
          <span className="text-[10px] tracking-widest font-mono font-bold text-slate-500 uppercase block pl-3 mb-2"> danh mục quản lý </span>
          
          <button
            onClick={() => setActiveTab('info')}
            className={`w-full flex items-center gap-3 px-4 py-3 text-xs uppercase tracking-wider font-semibold border-l-2 transition-all text-left ${
              activeTab === 'info'
                ? 'bg-slate-900 border-amber-500 text-amber-400 font-bold'
                : 'bg-transparent border-transparent text-slate-400 hover:text-slate-100 hover:bg-slate-900/40'
            }`}
          >
            <Building2 className="w-4 h-4 shrink-0" />
            <span>Quản trị Khách sạn</span>
          </button>

          <button
            onClick={() => {
              setActiveTab('rooms');
              setShowAddRoom(false);
              setEditingRoomId(null);
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 text-xs uppercase tracking-wider font-semibold border-l-2 transition-all text-left ${
              activeTab === 'rooms'
                ? 'bg-slate-900 border-amber-500 text-amber-400 font-bold'
                : 'bg-transparent border-transparent text-slate-400 hover:text-slate-100 hover:bg-slate-900/40'
            }`}
          >
            <BedDouble className="w-4 h-4 shrink-0" />
            <span>Quản Lý Hạng Phòng</span>
          </button>

          <button
            onClick={() => setActiveTab('members')}
            className={`w-full flex items-center gap-3 px-4 py-3 text-xs uppercase tracking-wider font-semibold border-l-2 transition-all text-left ${
              activeTab === 'members'
                ? 'bg-slate-900 border-amber-500 text-amber-400 font-bold'
                : 'bg-transparent border-transparent text-slate-400 hover:text-slate-100 hover:bg-slate-900/40'
            }`}
          >
            <Users className="w-4 h-4 shrink-0" />
            <span>Quản Lý Hội Viên</span>
          </button>

          <button
            onClick={() => setActiveTab('tiers')}
            className={`w-full flex items-center gap-3 px-4 py-3 text-xs uppercase tracking-wider font-semibold border-l-2 transition-all text-left ${
              activeTab === 'tiers'
                ? 'bg-slate-900 border-amber-500 text-amber-400 font-bold'
                : 'bg-transparent border-transparent text-slate-400 hover:text-slate-100 hover:bg-slate-900/40'
            }`}
          >
            <Award className="w-4 h-4 shrink-0" />
            <span>Cài Đặt Bậc Hội Viên</span>
          </button>

          <button
            onClick={() => setActiveTab('bookings')}
            className={`w-full flex items-center gap-3 px-4 py-3 text-xs uppercase tracking-wider font-semibold border-l-2 transition-all text-left ${
              activeTab === 'bookings'
                ? 'bg-slate-900 border-amber-500 text-amber-400 font-bold'
                : 'bg-transparent border-transparent text-slate-400 hover:text-slate-100 hover:bg-slate-900/40'
            }`}
          >
            <Clock className="w-4 h-4 shrink-0" />
            <span>Quản Lý Lịch Trình</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center gap-3 px-4 py-3 text-xs uppercase tracking-wider font-semibold border-l-2 transition-all text-left ${
              activeTab === 'settings'
                ? 'bg-slate-900 border-amber-500 text-amber-400 font-bold'
                : 'bg-transparent border-transparent text-slate-400 hover:text-slate-100 hover:bg-slate-900/40'
            }`}
          >
            <Mail className="w-4 h-4 shrink-0" />
            <span>Cài Đặt Hệ Thống</span>
          </button>

          <button
            onClick={() => setActiveTab('rules')}
            className={`w-full flex items-center gap-3 px-4 py-3 text-xs uppercase tracking-wider font-semibold border-l-2 transition-all text-left ${
              activeTab === 'rules'
                ? 'bg-slate-900 border-amber-500 text-amber-400 font-bold'
                : 'bg-transparent border-transparent text-slate-400 hover:text-slate-100 hover:bg-slate-900/40'
            }`}
          >
            <Scale className="w-4 h-4 shrink-0" />
            <span>Chính Sách &amp; Quy Định</span>
          </button>

          <button
            onClick={() => setActiveTab('promos')}
            className={`w-full flex items-center gap-3 px-4 py-3 text-xs uppercase tracking-wider font-semibold border-l-2 transition-all text-left ${
              activeTab === 'promos'
                ? 'bg-slate-900 border-amber-500 text-amber-400 font-bold'
                : 'bg-transparent border-transparent text-slate-400 hover:text-slate-100 hover:bg-slate-900/40'
            }`}
          >
            <Tag className="w-4 h-4 shrink-0" />
            <span>Chương Trình Khuyến Mãi</span>
          </button>
        </div>

        {/* Dynamic workspace view based on active tab */}
        <div className="lg:col-span-4 bg-[#FDFCFB] text-[#1A1A1A] border border-[#1A1A1A]/10 p-6 md:p-8 rounded-none shadow-sm space-y-6">
          
          {/* TAB 1: GENERAL INFO */}
          {activeTab === 'info' && (
            <div className="space-y-6">
              <div className="border-b border-[#1A1A1A]/10 pb-4">
                <h3 className="text-xl font-serif italic text-[#1A1A1A]">Khai Báo Thông Tin L'Horizon Resort</h3>
                <p className="text-xs text-[#1A1A1A]/60 font-light mt-1">Cập nhật hồ sơ hiển thị công cộng của resort, thông tin bảng hiệu khách sạn đối với khách du lịch vãng lai.</p>
              </div>

              <form onSubmit={handleSaveInfo} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs uppercase tracking-wider font-semibold text-[#1A1A1A]/70">Tên thương hiệu Resort</label>
                    <input
                      type="text"
                      value={infoForm.name}
                      onChange={(e) => setInfoForm({ ...infoForm, name: e.target.value })}
                      className="w-full bg-white border border-[#1A1A1A]/15 py-2 px-3.5 text-xs outline-none focus:border-[#1A1A1A] rounded-none font-medium"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs uppercase tracking-wider font-semibold text-[#1A1A1A]/70">Khẩu hiệu / Tagline</label>
                    <input
                      type="text"
                      value={infoForm.tagline}
                      onChange={(e) => setInfoForm({ ...infoForm, tagline: e.target.value })}
                      className="w-full bg-white border border-[#1A1A1A]/15 py-2 px-3.5 text-xs outline-none focus:border-[#1A1A1A] rounded-none font-medium"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs uppercase tracking-wider font-semibold text-[#1A1A1A]/70">Địa chỉ khách sạn</label>
                  <input
                    type="text"
                    value={infoForm.address}
                    onChange={(e) => setInfoForm({ ...infoForm, address: e.target.value })}
                    className="w-full bg-white border border-[#1A1A1A]/15 py-2 px-3.5 text-xs outline-none focus:border-[#1A1A1A] rounded-none font-medium"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs uppercase tracking-wider font-semibold text-[#1A1A1A]/70 font-sans">Liên kết hình ảnh đại diện (Cover URL)</label>
                  <input
                    type="text"
                    value={infoForm.coverImage}
                    onChange={(e) => setInfoForm({ ...infoForm, coverImage: e.target.value })}
                    className="w-full bg-white border border-[#1A1A1A]/15 py-2 px-3.5 text-xs font-mono outline-none focus:border-[#1A1A1A] rounded-none"
                  />
                  <p className="text-[10px] text-[#1A1A1A]/50 italic">Bạn có thể sử dụng các liên kết Unsplash cao cấp dành cho phòng nghỉ hoặc phong cảnh biển.</p>
                </div>

                <div className="space-y-1">
                  <label className="text-xs uppercase tracking-wider font-semibold text-[#1A1A1A]/70">Mô tả tóm tắt khu nghỉ dưỡng</label>
                  <textarea
                    rows={4}
                    value={infoForm.description}
                    onChange={(e) => setInfoForm({ ...infoForm, description: e.target.value })}
                    className="w-full bg-white border border-[#1A1A1A]/15 py-2.5 px-3.5 text-xs outline-none focus:border-[#1A1A1A] rounded-none font-light leading-relaxed"
                  />
                </div>

                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#1A1A1A] hover:bg-[#C5A059] text-white text-xs uppercase tracking-widest font-semibold transition-all rounded-none cursor-pointer flex items-center gap-2"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Cập Nhật Thông Tin Chung</span>
                </button>
              </form>
            </div>
          )}

          {/* TAB 2: ROOM MANAGEMENT */}
          {activeTab === 'rooms' && (
            <div className="space-y-6">
              
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-[#1A1A1A]/10 pb-4">
                <div>
                  <h3 className="text-xl font-serif italic text-[#1A1A1A]">Danh Mục Hạng Phòng Vận Hành</h3>
                  <p className="text-xs text-[#1A1A1A]/60 mt-1 font-light">Khai báo cấu trúc phòng, giá chào bán, sức chứa tối đa và tiện nghi nghỉ dưỡng đính kèm.</p>
                </div>

                {!showAddRoom && !editingRoomId && (
                  <button
                    onClick={() => {
                      setShowAddRoom(true);
                      setRoomEditForm({
                        name: '',
                        type: 'Phòng Đơn Tiêu Chuẩn',
                        price: 1000000,
                        beds: '1 giường đôi lớn',
                        capacity: 2,
                        size: 30,
                        amenities: ['wifi', 'ac', 'tv'],
                        description: ''
                      });
                    }}
                    className="px-4 py-2 bg-[#1A1A1A] hover:bg-[#C5A059] text-white text-xs uppercase tracking-wider font-semibold transition-all duration-200 cursor-pointer rounded-none flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Thêm Hạng Phòng Mới</span>
                  </button>
                )}
              </div>

              {/* Date lookup info filter widget */}
              <div className="bg-[#FAF9F6] border border-[#1A1A1A]/10 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 animate-in fade-in duration-300">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase tracking-widest font-mono font-bold text-[#C5A059] flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 shrink-0 text-[#C5A059]" />
                    Kiểm tra tình trạng trống &amp; Công suất phòng
                  </span>
                  <p className="text-[11px] text-[#1A1A1A]/65 font-light">
                    Số lượng phòng sẵn có khi khai báo được tự động áp dụng cho các ngày sau. Hãy chọn ngày cụ thể để xem biểu trạng thái đã đặt và khả dụng thực tế.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <label className="text-xs font-mono font-bold uppercase text-[#1A1A1A]/65 text-right whitespace-nowrap shrink-0">
                    Chọn ngày xem:
                  </label>
                  <input
                    type="date"
                    required
                    value={lookupDate}
                    onChange={(e) => {
                      if (e.target.value) setLookupDate(e.target.value);
                    }}
                    className="bg-white border border-[#1A1A1A]/15 py-1.5 px-3 text-xs font-semibold font-mono rounded-none outline-none focus:border-[#C5A059]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const d = new Date();
                      const yyyy = d.getFullYear();
                      const mm = String(d.getMonth() + 1).padStart(2, '0');
                      const dd = String(d.getDate()).padStart(2, '0');
                      setLookupDate(`${yyyy}-${mm}-${dd}`);
                    }}
                    className="px-2.5 py-1.5 bg-[#1A1A1A] hover:bg-[#C5A059] transition-all text-white font-mono text-[10px] uppercase font-bold"
                  >
                    Hôm nay
                  </button>
                </div>
              </div>

              {/* Add Room Form */}
              {showAddRoom && (
                <div className="bg-[#F9F7F4] border border-[#1A1A1A]/10 p-5 space-y-4 animate-in slide-in-from-top duration-300">
                  <h4 className="text-sm uppercase tracking-wider font-bold text-[#C5A059] font-sans">Khai Báo Phòng Mới</h4>
                  
                  <form onSubmit={handleAddRoomSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-[#1A1A1A]/60">Tên hạng phòng nghỉ</label>
                        <input
                          type="text"
                          required
                          value={roomEditForm.name || ''}
                          onChange={(e) => setRoomEditForm({ ...roomEditForm, name: e.target.value })}
                          placeholder="Superior Luxury King Garden"
                          className="w-full bg-white border border-[#1A1A1A]/15 py-2 px-3 text-xs rounded-none outline-none focus:border-[#1A1A1A]"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-[#1A1A1A]/60">Phân loại phòng (Room Type)</label>
                        <input
                          type="text"
                          required
                          value={roomEditForm.type || ''}
                          onChange={(e) => setRoomEditForm({ ...roomEditForm, type: e.target.value })}
                          placeholder="Phòng Đôi Thượng Hạng"
                          className="w-full bg-white border border-[#1A1A1A]/15 py-2 px-3 text-xs rounded-none outline-none focus:border-[#1A1A1A]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-[#1A1A1A]/60">Giá gốc (VND/đêm)</label>
                        <input
                          type="number"
                          required
                          value={roomEditForm.price || ''}
                          onChange={(e) => setRoomEditForm({ ...roomEditForm, price: Number(e.target.value) })}
                          placeholder="1500000"
                          className="w-full bg-white border border-[#1A1A1A]/15 py-2 px-3 text-xs rounded-none outline-none focus:border-[#1A1A1A] font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-[#1A1A1A]/60">Số khách tối đa</label>
                        <input
                          type="number"
                          value={roomEditForm.capacity || 2}
                          onChange={(e) => setRoomEditForm({ ...roomEditForm, capacity: Number(e.target.value) })}
                          className="w-full bg-white border border-[#1A1A1A]/15 py-2 px-3 text-xs rounded-none outline-none focus:border-[#1A1A1A]"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-[#1A1A1A]/60">Diện tích (m2)</label>
                        <input
                          type="number"
                          value={roomEditForm.size || 35}
                          onChange={(e) => setRoomEditForm({ ...roomEditForm, size: Number(e.target.value) })}
                          className="w-full bg-white border border-[#1A1A1A]/15 py-2 px-3 text-xs rounded-none outline-none focus:border-[#1A1A1A]"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-[#1A1A1A]/60">Số lượng phòng sẵn có</label>
                        <input
                          type="number"
                          required
                          value={roomEditForm.quantity || 10}
                          onChange={(e) => setRoomEditForm({ ...roomEditForm, quantity: Number(e.target.value) })}
                          className="w-full bg-white border border-[#1A1A1A]/15 py-2 px-3 text-xs rounded-none outline-none focus:border-[#1A1A1A] font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase font-bold text-[#1A1A1A]/60">Chi tiết giường ngủ</label>
                        <input
                          type="text"
                          value={roomEditForm.beds || ''}
                          onChange={(e) => setRoomEditForm({ ...roomEditForm, beds: e.target.value })}
                          placeholder="1 giường tròn King-size"
                          className="w-full bg-white border border-[#1A1A1A]/15 py-2 px-3 text-xs rounded-none outline-none focus:border-[#1A1A1A]"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-[#1A1A1A]/60">Liên kết hình ảnh minh họa (Image URL)</label>
                      <input
                        type="text"
                        value={roomEditForm.image || ''}
                        onChange={(e) => setRoomEditForm({ ...roomEditForm, image: e.target.value })}
                        placeholder="https://images.unsplash.com/photo-..."
                        className="w-full bg-white border border-[#1A1A1A]/15 py-2 px-3 text-xs rounded-none outline-none focus:border-[#1A1A1A] font-mono"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-[10px] uppercase font-bold text-[#1A1A1A]/60">Cấu hình Trang thiết bị tiện nghi:</label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-white p-3 border border-[#1A1A1A]/10 max-h-36 overflow-y-auto">
                        {ALL_AMENITIES.map(amenity => {
                          const isChecked = (roomEditForm.amenities || []).includes(amenity.id);
                          return (
                            <label key={amenity.id} className="flex items-center space-x-2 text-[11px] cursor-pointer text-[#1A1A1A]/85">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => toggleAmenityInForm(amenity.id)}
                                className="accent-amber-550 accent-amber-500 rounded-none w-3.5 h-3.5"
                              />
                              <span>{amenity.name}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-bold text-[#1A1A1A]/60">Lời giới thiệu chi tiết phòng</label>
                      <textarea
                        rows={2}
                        value={roomEditForm.description || ''}
                        onChange={(e) => setRoomEditForm({ ...roomEditForm, description: e.target.value })}
                        className="w-full bg-white border border-[#1A1A1A]/15 py-2 px-3 text-xs rounded-none outline-none focus:border-[#1A1A1A]"
                      />
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="submit"
                        className="px-5 py-2 bg-emerald-700 hover:bg-emerald-600 text-white text-xs uppercase tracking-wider font-semibold transition-all shrink-0 cursor-pointer rounded-none"
                      >
                        Khởi tạo cấu trúc
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowAddRoom(false);
                          setRoomEditForm({});
                        }}
                        className="px-5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs uppercase tracking-wider font-semibold transition-all shrink-0 cursor-pointer rounded-none"
                      >
                        Hủy
                      </button>
                    </div>
                  </form>
                </div>
              )}

              {/* Editing existing Room mode block */}
              {editingRoomId && (
                <div className="bg-[#FAF6EC] border border-[#C5A059]/30 p-5 space-y-4 animate-in duration-200">
                  <h4 className="text-xs uppercase tracking-wider font-extrabold text-[#C5A059] font-sans">Đang chỉnh sửa hạng phòng: {roomEditForm.name}</h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-semibold text-[#1A1A1A]/60">Tên phòng nghỉ</label>
                      <input
                        type="text"
                        value={roomEditForm.name || ''}
                        onChange={(e) => setRoomEditForm({ ...roomEditForm, name: e.target.value })}
                        className="w-full bg-white border border-[#1A1A1A]/15 py-2 px-3 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-semibold text-[#1A1A1A]/60">Phân loại hạng</label>
                      <input
                        type="text"
                        value={roomEditForm.type || ''}
                        onChange={(e) => setRoomEditForm({ ...roomEditForm, type: e.target.value })}
                        className="w-full bg-white border border-[#1A1A1A]/15 py-2 px-3 text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-semibold text-[#1A1A1A]/60">Giá niêm yết (VND/đêm)</label>
                      <input
                        type="number"
                        value={roomEditForm.price || ''}
                        onChange={(e) => setRoomEditForm({ ...roomEditForm, price: Number(e.target.value) })}
                        className="w-full bg-white border border-[#1A1A1A]/15 py-2 px-3 text-xs font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-semibold text-[#1A1A1A]/60">Số khách</label>
                      <input
                        type="number"
                        value={roomEditForm.capacity || 2}
                        onChange={(e) => setRoomEditForm({ ...roomEditForm, capacity: Number(e.target.value) })}
                        className="w-full bg-white border border-[#1A1A1A]/15 py-2 px-3 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-semibold text-[#1A1A1A]/60">Diện tích (m2)</label>
                      <input
                        type="number"
                        value={roomEditForm.size || 35}
                        onChange={(e) => setRoomEditForm({ ...roomEditForm, size: Number(e.target.value) })}
                        className="w-full bg-white border border-[#1A1A1A]/15 py-2 px-3 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase font-semibold text-[#1A1A1A]/60">Số lượng phòng sẵn có</label>
                      <input
                        type="number"
                        value={roomEditForm.quantity || 0}
                        onChange={(e) => setRoomEditForm({ ...roomEditForm, quantity: Number(e.target.value) })}
                        className="w-full bg-white border border-[#1A1A1A]/15 py-2 px-3 text-xs font-mono"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-semibold text-[#1A1A1A]/60">Liên kết ảnh lớn</label>
                    <input
                      type="text"
                      value={roomEditForm.image || ''}
                      onChange={(e) => setRoomEditForm({ ...roomEditForm, image: e.target.value })}
                      className="w-full bg-white border border-[#1A1A1A]/15 py-2 px-3 text-xs font-mono"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-[10px] uppercase font-semibold text-[#1A1A1A]/60">Tiện nghi có sẵn:</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-white p-3 border border-[#1A1A1A]/10 max-h-36 overflow-y-auto">
                      {ALL_AMENITIES.map(amenity => {
                        const isChecked = (roomEditForm.amenities || []).includes(amenity.id);
                        return (
                          <label key={amenity.id} className="flex items-center space-x-2 text-[11px] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleAmenityInForm(amenity.id)}
                              className="accent-amber-500 rounded-none w-3.5 h-3.5"
                            />
                            <span>{amenity.name}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-semibold text-[#1A1A1A]/60">Mô tả tóm tắt</label>
                    <textarea
                      rows={2}
                      value={roomEditForm.description || ''}
                      onChange={(e) => setRoomEditForm({ ...roomEditForm, description: e.target.value })}
                      className="w-full bg-white border border-[#1A1A1A]/15 py-2 px-3 text-xs leading-relaxed"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleSaveRoomEdit}
                      className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer rounded-none"
                    >
                      Xác nhận lưu
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingRoomId(null);
                        setRoomEditForm({});
                      }}
                      className="px-5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer rounded-none"
                    >
                      Hủy bỏ
                    </button>
                  </div>
                </div>
              )}

              {/* Rooms Management list */}
              <div className="space-y-4">
                <span className="text-[10px] uppercase tracking-wider font-bold text-slate-500 block">Danh sách hạng phòng hoạt động ({rooms.length})</span>
                
                <div className="divide-y divide-[#1A1A1A]/5 max-h-[500px] overflow-y-auto pr-2">
                  {rooms.map((room) => {
                    const totalQty = room.quantity ?? 10;
                    
                    // Filter bookings overlapping with lookupDate dynamically
                    const bookedQtyForDate = bookings ? bookings.filter(b => {
                      if (b.roomId !== room.id) return false;
                      if (b.status === 'Cancelled') return false;
                      
                      const dateObjStr = b.checkIn;
                      const dateObjOutStr = b.checkOut;
                      return lookupDate >= dateObjStr && lookupDate < dateObjOutStr;
                    }).length : 0;
                    
                    const remainingQtyForDate = Math.max(0, totalQty - bookedQtyForDate);
                    
                    return (
                      <div key={room.id} className="py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <img
                            src={room.image}
                            alt={room.name}
                            className="w-14 h-14 object-cover border border-[#1A1A1A]/10"
                          />
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <h4 className="text-xs font-bold text-[#1A1A1A] font-sans">{room.name}</h4>
                              {room.isOutOfOrder && (
                                <span className="bg-rose-100 text-rose-800 text-[8px] font-mono font-bold uppercase px-1.5 py-0.5 animate-pulse border border-rose-300">
                                  🚨 OUT-OF-ORDER (Đang Khóa)
                                </span>
                              )}
                            </div>
                            <div className="flex flex-wrap gap-2 text-[10px] text-[#1A1A1A]/65 font-light">
                              <span>Phân khúc: <strong className="text-[#1A1A1A] font-semibold">{room.type}</strong></span>
                              <span>•</span>
                              <span>Diện tích: <strong className="text-[#1A1A1A] font-semibold">{room.size} m²</strong></span>
                              <span>•</span>
                              <span>Giường: <strong className="text-[#1A1A1A] font-semibold">{room.beds}</strong></span>
                            </div>
                            <p className="text-[11px] text-[#C5A059] font-mono font-bold">Giá niêm yết: {room.price.toLocaleString()} VNĐ / Đêm</p>
                            
                            <div className="flex flex-wrap items-center gap-2 mt-1.5">
                              <span className="text-[10px] uppercase font-mono font-bold px-1.5 py-0.5 border bg-slate-50 border-[#1A1A1A]/10 text-slate-700" title="Tổng số phòng sẵn có được khai báo vận hành">
                                Sẵn có: {totalQty}
                              </span>
                              <span className="text-[10px] uppercase font-mono font-bold px-1.5 py-0.5 border bg-blue-50 border-blue-150 text-blue-800" title={`Số lượng phòng có khách ở vào ngày ${lookupDate}`}>
                                Đã đặt ({lookupDate}): {bookedQtyForDate}
                              </span>
                              <span className={`text-[10px] uppercase font-mono font-bold px-1.5 py-0.5 border ${remainingQtyForDate <= 2 ? 'bg-[#FCF5E8] text-[#9A6200] border-[#E8D1B5]' : 'bg-emerald-50 text-emerald-850 border-[#D4EDDA]'}`} title={`Số phòng trống thực tế còn lại ngày ${lookupDate}`}>
                                Còn lại ({lookupDate}): {remainingQtyForDate}
                              </span>
                            </div>
                          </div>
                        </div>

                      <div className="flex items-center gap-2.5 shrink-0 ml-auto sm:ml-0">
                        {/* Out of Order quick lock toggle button */}
                        <button
                          onClick={() => {
                            const updated = rooms.map(r => r.id === room.id ? { ...r, isOutOfOrder: !r.isOutOfOrder } : r);
                            onUpdateRooms(updated);
                          }}
                          className={`px-2.5 py-1.5 border text-[10px] font-mono font-bold uppercase transition-all rounded-none cursor-pointer ${
                            room.isOutOfOrder 
                              ? 'bg-rose-600 text-white border-rose-600 hover:bg-rose-700 font-bold' 
                              : 'bg-white text-slate-700 border-[#1A1A1A]/10 hover:bg-slate-50'
                          }`}
                          title={room.isOutOfOrder ? "Mở khóa phòng" : "Khóa phòng Out-of-Order nhanh"}
                        >
                          {room.isOutOfOrder ? "🔒 ĐANG KHÓA (OOO)" : "🔓 KHÓA NHANH (OOO)"}
                        </button>

                        <button
                          onClick={() => handleStartEditRoom(room)}
                          className="p-1.5 border border-[#1A1A1A]/10 hover:border-[#C5A059] text-[#1A1A1A] hover:bg-[#C5A059]/5 transition-all rounded-none cursor-pointer"
                          title="Sửa phòng"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteRoom(room.id)}
                          className="p-1.5 border border-red-200 hover:border-rose-600 text-rose-600 hover:bg-rose-50 transition-all rounded-none cursor-pointer"
                          title="Xóa phòng"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: SYSTEM RULES & PET POLICY ETC */}
          {activeTab === 'rules' && (
            <div className="space-y-6">
              <div className="border-b border-[#1A1A1A]/10 pb-4">
                <h3 className="text-xl font-serif italic text-[#1A1A1A]">Điều Khoản, Quy Định &amp; Chính Sách</h3>
                <p className="text-xs text-[#1A1A1A]/60 mt-1 font-light">Thiết lập các mốc thời quy định lưu trú, chính sách bảo lãnh đối với thẻ tín dụng và điều kiện phạt hủy phòng trễ hẹn đối với hội viên.</p>
              </div>

              <form onSubmit={handleSaveRules} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs uppercase tracking-wider font-semibold text-[#1A1A1A]/70">Quy định giờ Check-in (Nhận phòng)</label>
                    <input
                      type="text"
                      value={rulesForm.checkInTime}
                      onChange={(e) => setRulesForm({ ...rulesForm, checkInTime: e.target.value })}
                      className="w-full bg-white border border-[#1A1A1A]/15 py-2 px-3.5 text-xs outline-none focus:border-[#1A1A1A] rounded-none font-medium"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs uppercase tracking-wider font-semibold text-[#1A1A1A]/70">Quy định giờ Check-out (Trả phòng)</label>
                    <input
                      type="text"
                      value={rulesForm.checkOutTime}
                      onChange={(e) => setRulesForm({ ...rulesForm, checkOutTime: e.target.value })}
                      className="w-full bg-white border border-[#1A1A1A]/15 py-2 px-3.5 text-xs outline-none focus:border-[#1A1A1A] rounded-none font-medium"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs uppercase tracking-wider font-semibold text-[#1A1A1A]/70 block">Điều kiện điều khoản Hủy phòng (Cancellation Terms)</label>
                  <textarea
                    rows={3}
                    value={rulesForm.cancellationPolicy}
                    onChange={(e) => setRulesForm({ ...rulesForm, cancellationPolicy: e.target.value })}
                    className="w-full bg-white border border-[#1A1A1A]/15 py-2.5 px-3.5 text-xs outline-none focus:border-[#1A1A1A] rounded-none font-light leading-relaxed"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs uppercase tracking-wider font-semibold text-[#1A1A1A]/70 block">Quy định Đặt cọc &amp; Thẻ tín dụng bảo giữ chỗ (Guarantee Card Policy)</label>
                  <textarea
                    rows={3}
                    value={rulesForm.depositPolicy}
                    onChange={(e) => setRulesForm({ ...rulesForm, depositPolicy: e.target.value })}
                    className="w-full bg-white border border-[#1A1A1A]/15 py-2.5 px-3.5 text-xs outline-none focus:border-[#1A1A1A] rounded-none font-light leading-relaxed"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs uppercase tracking-wider font-semibold text-[#1A1A1A]/70 block">Quy chuẩn đón tiếp vật nuôi &amp; Trẻ sơ sinh</label>
                  <input
                    type="text"
                    value={rulesForm.petPolicy}
                    onChange={(e) => setRulesForm({ ...rulesForm, petPolicy: e.target.value })}
                    className="w-full bg-white border border-[#1A1A1A]/15 py-2 px-3.5 text-xs outline-none focus:border-[#1A1A1A] rounded-none font-medium"
                  />
                </div>

                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#1A1A1A] hover:bg-[#C5A059] text-white text-xs uppercase tracking-widest font-semibold transition-all rounded-none cursor-pointer flex items-center gap-2"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Cập Nhật Chính Sách &amp; Quy Quy Định</span>
                </button>
              </form>
            </div>
          )}

          {/* TAB 4: PROMOTIONS */}
          {activeTab === 'promos' && (
            <div className="space-y-6">
              
              <div className="border-b border-[#1A1A1A]/10 pb-4">
                <h3 className="text-xl font-serif italic text-[#1A1A1A]">Chương Trình Ưu Đãi &amp; Khuyến Mãi Thành Viên</h3>
                <p className="text-xs text-[#1A1A1A]/60 mt-1 font-light">Quản trị các chiến dịch chiết khấu tự động, tạo các mã Coupon VIP giảm trực tiếp vào hóa đơn Check-out giữ chỗ.</p>
              </div>

              {/* Add Promo Code Form */}
              <div className="p-4 bg-[#F9F7F4] border border-[#1A1A1A]/10">
                <span className="text-[10px] uppercase tracking-widest text-[#C5A059] font-bold font-mono block mb-3">🎫 phát hành mã ưu đãi nội bộ </span>
                <form onSubmit={handleAddPromo} className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
                  <div className="space-y-1 sm:col-span-1">
                    <label className="text-[10px] uppercase font-bold text-[#1A1A1A]/60">Mã Coupon</label>
                    <input
                      type="text"
                      required
                      value={newPromoCode}
                      onChange={(e) => setNewPromoCode(e.target.value)}
                      placeholder="SUMMER26"
                      className="w-full bg-white border border-[#1A1A1A]/15 py-2 px-3 text-xs uppercase rounded-none outline-none font-mono"
                    />
                  </div>
                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-[10px] uppercase font-bold text-[#1A1A1A]/60">Nội dung quà tặng / Chiết khấu</label>
                    <input
                      type="text"
                      required
                      value={newPromoDesc}
                      onChange={(e) => setNewPromoDesc(e.target.value)}
                      placeholder="Giảm thêm 15% tổng hóa đơn cho dịp nghỉ mát hè"
                      className="w-full bg-white border border-[#1A1A1A]/15 py-2 px-3 text-xs rounded-none outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2 bg-[#1A1A1A] hover:bg-[#C5A059] text-white text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer rounded-none outline-none"
                  >
                    Tạo Ưu Đãi
                  </button>
                </form>
              </div>

              {/* Promotions Table */}
              <div className="space-y-3">
                <span className="text-[10px] uppercase tracking-wider font-bold text-slate-500 block">Các chương trình hoạt động nội bộ</span>
                
                <div className="border border-[#1A1A1A]/10 divide-y divide-[#1A1A1A]/5 rounded-none overflow-hidden bg-white">
                  {promotions.map((promo) => (
                    <div key={promo.id} className="p-3.5 flex items-center justify-between gap-4 text-xs">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 bg-amber-500/10 border border-amber-500/30 text-amber-800 font-mono text-[10px] font-bold rounded-none">
                            {promo.code}
                          </span>
                          {!promo.active && (
                            <span className="text-[9px] px-1.5 py-0.5 bg-slate-200 text-slate-600 rounded-none tracking-widest uppercase font-bold">
                              Tạm Ngừng
                            </span>
                          )}
                        </div>
                        <p className="text-[#1A1A1A]/80 font-light">{promo.desc}</p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => togglePromoStatus(promo.id)}
                          className={`px-3 py-1 text-[10px] uppercase tracking-wider font-semibold border rounded-none cursor-pointer transition-colors ${
                            promo.active
                              ? 'border-amber-400 hover:border-amber-500 text-amber-700 bg-amber-50/50'
                              : 'border-slate-300 hover:border-slate-400 text-slate-500 hover:text-slate-700'
                          }`}
                        >
                          {promo.active ? 'Tắt' : 'Kích Hoạt'}
                        </button>
                        <button
                          onClick={() => handleDeletePromo(promo.id)}
                          className="p-1 px-1.5 border border-red-200 hover:border-rose-600 text-rose-600 hover:bg-rose-50 transition-colors rounded-none cursor-pointer"
                          title="Xóa ưu đãi"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: AURORA LOYALTY MEMBER MANAGEMENT */}
          {activeTab === 'members' && (
            <div className="space-y-6">
              <div className="border-b border-[#1A1A1A]/10 pb-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h3 className="text-xl font-serif italic text-[#1A1A1A]">Hội Viên Aurora Loyalty</h3>
                  <p className="text-xs text-[#1A1A1A]/60 mt-1 font-light">
                    Danh sách các hội viên đăng ký tài khoản, giám sát điểm tích lũy, nâng hạ hạng bậc Diamond/Platinum/Gold và quản trị đặc quyền.
                  </p>
                </div>
              </div>

              {/* Loyalty Program Summary Statistics */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <div className="border border-[#1A1A1A]/10 p-4 bg-white text-center">
                  <span className="text-[10px] font-mono tracking-wider text-[#1A1A1A]/55 uppercase block">Tổng hội viên</span>
                  <span className="text-2xl font-serif font-semibold text-[#1A1A1A] block mt-1">{members.length}</span>
                </div>
                <div className="border border-[#1A1A1A]/10 p-4 bg-[#6366F1]/5 text-center">
                  <span className="text-[10px] font-mono tracking-wider text-indigo-700 uppercase block">💎 Diamond [≥2500]</span>
                  <span className="text-2xl font-serif font-semibold text-indigo-900 block mt-1">
                    {members.filter(m => m.points >= 2500).length}
                  </span>
                </div>
                <div className="border border-[#1A1A1A]/10 p-4 bg-[#EC4899]/5 text-center">
                  <span className="text-[10px] font-mono tracking-wider text-pink-700 uppercase block">👑 Platinum [1200-2499]</span>
                  <span className="text-2xl font-serif font-semibold text-pink-900 block mt-1">
                    {members.filter(m => m.points >= 1200 && m.points < 2500).length}
                  </span>
                </div>
                <div className="border border-[#1A1A1A]/10 p-4 bg-[#F59E0B]/5 text-center">
                  <span className="text-[10px] font-mono tracking-wider text-amber-700 uppercase block">🥇 Gold [500-1199]</span>
                  <span className="text-2xl font-serif font-semibold text-amber-900 block mt-1">
                    {members.filter(m => m.points >= 500 && m.points < 1200).length}
                  </span>
                </div>
                <div className="border border-[#1A1A1A]/10 p-4 bg-[#10B981]/5 text-center">
                  <span className="text-[10px] font-mono tracking-wider text-emerald-700 uppercase block">🥈 Silver [100-499]</span>
                  <span className="text-2xl font-serif font-semibold text-emerald-900 block mt-1">
                    {members.filter(m => m.points >= 100 && m.points < 500).length}
                  </span>
                </div>
              </div>

              {/* Search input field */}
              <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="relative w-full md:w-80">
                  <span className="absolute left-3 top-3.5 text-[#1A1A1A]/50">
                    <Search className="w-3.5 h-3.5" />
                  </span>
                  <input
                    type="text"
                    value={searchMemberQuery}
                    onChange={(e) => setSearchMemberQuery(e.target.value)}
                    placeholder="Tìm tên, hòm thư hoặc số điện thoại..."
                    className="w-full bg-white border border-[#1A1A1A]/15 py-2.5 px-3 pl-9 text-xs outline-none focus:border-[#1A1A1A] rounded-none font-medium"
                  />
                </div>
              </div>

              {/* Members List Table / Cards */}
              <div className="border border-[#1A1A1A]/10 bg-white rounded-none overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-[#FAF9F6] border-b border-[#1A1A1A]/10 text-[#1A1A1A]/70 uppercase font-mono text-[9px] tracking-wider">
                        <th className="p-4 font-semibold">Hội viên</th>
                        <th className="p-4 font-semibold">Thông tin liên hệ</th>
                        <th className="p-4 font-semibold">Hạng Aurora</th>
                        <th className="p-4 font-semibold text-right">Điểm tích lũy</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1A1A1A]/5 text-[#1A1A1A]/90">
                      {filteredMembers.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="p-12 text-center text-slate-400 italic">
                            Chưa tìm thấy hội viên nào khớp với từ khóa tìm kiếm.
                          </td>
                        </tr>
                      ) : (
                        filteredMembers.map((member) => (
                          <tr key={member.email} className="hover:bg-[#FAF9F6]/40 transition-colors">
                            <td className="p-4">
                              <div className="font-semibold text-sm">{member.fullName}</div>
                              <span className="text-[10px] text-slate-500 font-mono">Tham gia: {member.joinedDate}</span>
                            </td>
                            <td className="p-4">
                              <div className="font-sans text-xs">{member.email}</div>
                              <div className="text-[10px] text-slate-500 font-mono mt-0.5">{member.phone}</div>
                            </td>
                            <td className="p-4">
                              <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-bold font-mono tracking-wide ${
                                member.tier === 'Diamond' ? 'bg-indigo-50 border border-indigo-200 text-indigo-700' :
                                member.tier === 'Platinum' ? 'bg-pink-50 border border-pink-200 text-pink-700' :
                                member.tier === 'Gold' ? 'bg-amber-50 border border-amber-200 text-amber-900' :
                                member.tier === 'Silver' ? 'bg-emerald-50 border border-emerald-200 text-emerald-800' :
                                'bg-slate-50 border border-slate-200 text-slate-700'
                              }`}>
                                <span className="w-1 h-1 rounded-full bg-current" />
                                {member.tier.toUpperCase()}
                              </span>
                            </td>
                            <td className="p-4 font-mono font-bold text-sm text-right">
                              {member.points} pts
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: SCHEDULES & ACTIVE BOOKINGS */}
          {activeTab === 'bookings' && (
            <div className="space-y-6">
              <div className="border-b border-[#1A1A1A]/10 pb-4">
                <h3 className="text-xl font-serif italic text-[#1A1A1A]">Quản Lý Lịch Trình &amp; Đặt Phòng</h3>
                <p className="text-xs text-[#1A1A1A]/60 mt-1 font-light">
                  Theo dõi trạng thái check-in, lịch đặt trước, phê duyệt hoàn tất nghỉ dưỡng, hoặc hủy lịch trình đặt của toàn bộ khách hàng.
                </p>
              </div>

              {/* Bookings Tracker Summary Area */}
              <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
                <div className="border border-[#1A1A1A]/10 p-3.5 bg-white text-center">
                  <span className="text-[10px] font-mono tracking-wider text-slate-500 uppercase block">Tổng đơn</span>
                  <span className="text-2xl font-serif font-semibold text-[#1A1A1A] block mt-1">{bookings.length}</span>
                </div>
                <div className="border border-[#1A1A1A]/10 p-3.5 bg-amber-500/5 text-center">
                  <span className="text-[10px] font-mono tracking-wider text-amber-700 uppercase block">🕒 Chưa diễn ra</span>
                  <span className="text-2xl font-serif font-semibold text-amber-900 block mt-1">
                    {bookings.filter(b => getBookingStatus(b) === 'Upcoming').length}
                  </span>
                </div>
                <div className="border border-[#1A1A1A]/10 p-3.5 bg-emerald-500/5 text-center">
                  <span className="text-[10px] font-mono tracking-wider text-emerald-700 uppercase block">✅ Đã checkout</span>
                  <span className="text-2xl font-serif font-semibold text-emerald-900 block mt-1">
                    {bookings.filter(b => getBookingStatus(b) === 'Completed').length}
                  </span>
                </div>
                <div className="border border-[#1A1A1A]/10 p-3.5 bg-purple-500/5 text-center">
                  <span className="text-[10px] font-mono tracking-wider text-purple-700 uppercase block">⚠️ No show</span>
                  <span className="text-2xl font-serif font-semibold text-purple-900 block mt-1">
                    {bookings.filter(b => getBookingStatus(b) === 'No show').length}
                  </span>
                </div>
                <div className="border border-[#1A1A1A]/10 p-3.5 bg-rose-500/5 text-center">
                  <span className="text-[10px] font-mono tracking-wider text-rose-700 uppercase block">❌ Đã hủy</span>
                  <span className="text-2xl font-serif font-semibold text-rose-900 block mt-1">
                    {bookings.filter(b => getBookingStatus(b) === 'Cancelled').length}
                  </span>
                </div>
                <div className="border border-[#1A1A1A]/10 p-3.5 bg-indigo-500/5 text-center col-span-2 md:col-span-1">
                  <span className="text-[10px] font-mono tracking-wider text-indigo-700 uppercase block">💰 Doanh số thực</span>
                  <span className="text-lg font-serif font-semibold text-indigo-900 block mt-1">
                    {bookings.filter(b => getBookingStatus(b) !== 'Cancelled' && getBookingStatus(b) !== 'No show').reduce((acc, curr) => acc + curr.finalAmount, 0).toLocaleString()} <span className="text-xs">đ</span>
                  </span>
                </div>
              </div>

              {/* Filtering & Searching tools */}
              <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="relative w-full md:w-80">
                  <span className="absolute left-3 top-3.5 text-[#1A1A1A]/50 font-sans">
                    <Search className="w-3.5 h-3.5" />
                  </span>
                  <input
                    type="text"
                    value={searchBookingQuery}
                    onChange={(e) => setSearchBookingQuery(e.target.value)}
                    placeholder="Tìm mã đơn, tên khách, hoặc hạng phòng..."
                    className="w-full bg-white border border-[#1A1A1A]/15 py-2.5 px-3 pl-9 text-xs outline-none focus:border-[#1A1A1A] rounded-none font-medium"
                  />
                </div>

                <div className="flex flex-wrap bg-slate-100 p-1 border border-slate-200 text-xs gap-1">
                  {(['All', 'Upcoming', 'Completed', 'No show', 'Cancelled'] as const).map((status) => (
                    <button
                      key={status}
                      onClick={() => setStatusFilter(status)}
                      className={`px-3 py-1.5 font-sans font-medium transition-all cursor-pointer text-[11px] ${
                        statusFilter === status
                          ? 'bg-[#1A1A1A] text-white'
                          : 'text-[#1A1A1A]/60 hover:text-[#1A1A1A]'
                      }`}
                    >
                      {status === 'All' ? 'Tất cả' : status === 'Upcoming' ? 'Chưa diễn ra' : status === 'Completed' ? 'Đã check out' : status === 'No show' ? 'No show' : 'Đã hủy'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Booking logs list */}
              <div className="space-y-4">
                {bookings
                  .filter(b => {
                    // Match Search Query
                    const q = searchBookingQuery.toLowerCase();
                    const matchesSearch = 
                      b.id.toLowerCase().includes(q) || 
                      b.roomName.toLowerCase().includes(q) ||
                      (b.guestName && b.guestName.toLowerCase().includes(q)) || 
                      (b.guestEmail && b.guestEmail.toLowerCase().includes(q)) ||
                      (b.guestPhone && b.guestPhone.includes(q)) ||
                      b.roomType.toLowerCase().includes(q);
                    
                    // Match Effective Status Filter based on Date comparison with Today
                    const effectiveStatus = getBookingStatus(b);
                    const matchesStatus = statusFilter === 'All' || effectiveStatus === statusFilter;

                    return matchesSearch && matchesStatus;
                  })
                  .map((booking) => {
                    const effectiveStatus = getBookingStatus(booking);
                    const badgeInfo = getStatusBadgeInfo(effectiveStatus);

                    return (
                      <div key={booking.id} className="border border-[#1A1A1A]/10 bg-white p-5 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 relative">
                        
                        {/* Room preview info col */}
                        <div className="lg:col-span-3 space-y-1.5">
                          <div className="text-[9px] font-mono uppercase tracking-widest text-[#C5A059] font-bold">
                            Hạng phòng đã đặt
                          </div>
                          <div className="font-serif italic text-base text-[#1A1A1A] font-medium leading-tight">
                            {booking.roomName}
                          </div>
                          <span className="inline-block text-[10px] font-mono uppercase tracking-wider text-slate-500 bg-slate-50 border border-slate-200/60 px-2 py-0.5">
                            {booking.roomType}
                          </span>
                        </div>

                        {/* Guest credentials / Info col */}
                        <div className="lg:col-span-5 space-y-3 font-sans border-l lg:border-l-[#1A1A1A]/10 pl-0 lg:pl-6">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-mono text-xs font-bold bg-[#1A1A1A] text-amber-400 px-2 py-0.5 select-all">
                                {booking.id}
                              </span>
                              <span className={`px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider font-mono border flex items-center gap-1.5 ${badgeInfo.badgeClass}`}>
                                <span className={`w-1.5 h-1.5 rounded-full ${badgeInfo.dotClass}`} />
                                {badgeInfo.label}
                              </span>
                            </div>
                            
                            <div className="space-y-1">
                              <h4 className="text-xs uppercase tracking-widest text-slate-450 font-bold font-mono">Thông tin hành khách</h4>
                              <div className="text-sm font-semibold">{booking.guestName || 'Không có tên'}</div>
                              <div className="text-xs text-[#1A1A1A]/80">{booking.guestEmail} | {booking.guestPhone}</div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 pt-1.5 border-t border-[#1A1A1A]/5 text-[11px]">
                              <div>
                                <span className="text-[#1A1A1A]/50 block uppercase tracking-wider font-mono text-[9px]">Check-In</span>
                                <span className="font-bold font-mono text-[#1A1A1A]/80">{booking.checkIn}</span>
                              </div>
                              <div>
                                <span className="text-[#1A1A1A]/50 block uppercase tracking-wider font-mono text-[9px]">Check-Out</span>
                                <span className="font-bold font-mono text-[#1A1A1A]/80">{booking.checkOut}</span>
                              </div>
                            </div>

                            <div className="pt-1.5 text-xs text-[#1A1A1A]/70 font-light flex items-center gap-4">
                              <span>Sống tại resort: <strong className="font-semibold">{booking.nights} đêm</strong></span>
                              <span>Hành khách: <strong className="font-semibold">{booking.totalGuests} người</strong></span>
                            </div>

                            {booking.guestNotes && (
                              <div className="mt-2.5 p-2 bg-[#FAF9F6] border-l-2 border-amber-500/40 text-[10px] text-slate-600 font-light leading-relaxed">
                                &ldquo;{booking.guestNotes}&rdquo;
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Transaction values / action controllers col */}
                        <div className="lg:col-span-4 space-y-4 border-l lg:border-l-[#1A1A1A]/10 pl-0 lg:pl-6 flex flex-col justify-between">
                          <div className="space-y-2">
                            <h4 className="text-xs uppercase tracking-widest text-slate-450 font-bold font-mono border-b border-[#1A1A1A]/5 pb-1">Hóa đơn thanh toán</h4>
                            <div className="flex justify-between items-center text-xs text-[#1A1A1A]/70 font-light">
                              <span>Chi phí ban đầu:</span>
                              <span className="font-mono text-[11px] line-through">{(booking.originalAmount ?? (booking.roomPrice * booking.nights)).toLocaleString()} đ</span>
                            </div>
                            {booking.discountAmount > 0 && (
                              <div className="flex justify-between items-center text-xs text-rose-700 font-light">
                                <span>Sử dụng ưu đãi:</span>
                                <span className="font-mono text-[11px] font-bold">-{booking.discountAmount.toLocaleString()} đ</span>
                              </div>
                            )}
                            {booking.pointsRedeemed > 0 && (
                              <div className="flex justify-between items-center text-xs text-indigo-700 font-light">
                                <span>Tiêu {booking.pointsRedeemed} pts:</span>
                                <span className="font-mono text-[11px] font-bold">-{booking.pointsRedeemedValue.toLocaleString()} đ</span>
                              </div>
                            )}
                            
                            <div className="flex justify-between items-center text-xs pt-1 border-t border-[#1A1A1A]/5">
                              <span className="text-[#1A1A1A] font-bold">Sau cùng:</span>
                              <span className="text-sm font-bold font-mono text-[#C5A059]">{booking.finalAmount.toLocaleString()} đ</span>
                            </div>

                            {booking.earnedPoints > 0 && (
                              <div className="text-[10px] text-emerald-800 bg-emerald-50 px-2 py-0.5 inline-flex items-center gap-1 border border-emerald-100">
                                <span>🏵 +{booking.earnedPoints} pts Loyalty</span>
                              </div>
                            )}

                            <div className="text-[10px] mt-1.5 text-slate-500 font-mono">
                              Phương thức: {booking.paymentMethod} (*{booking.paymentCardLast4})
                              <br />
                              Giao dịch: {booking.bookingTime}
                            </div>
                          </div>

                          {/* Booking alteration triggers */}
                          <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-slate-100">
                            {effectiveStatus === 'Upcoming' && (
                              <>
                                <button
                                  onClick={() => {
                                    const confirmAction = confirm('Xác nhận hoàn tất thủ tục check-out cho khách đặt phòng này?');
                                    if (confirmAction) {
                                      const updated = bookings.map(b => {
                                        if (b.id === booking.id) return { ...b, status: 'Completed' as const };
                                        return b;
                                      });
                                      onUpdateBookings(updated);
                                      triggerToast(`Xác nhận hoàn tất kỳ nghỉ và hoàn thành hóa đơn ${booking.id} thành công!`);
                                    }
                                  }}
                                  className="flex-grow py-2 bg-slate-900 border border-transparent text-white text-[10px] uppercase font-bold tracking-wider hover:bg-[#C5A059] transition-all cursor-pointer text-center"
                                >
                                  Hoàn tất Checkout
                                </button>
                                <button
                                  onClick={() => {
                                    const confirmAction = confirm('Xác nhận đánh dấu No Show (Khách không đến nhận phòng)?');
                                    if (confirmAction) {
                                      const updated = bookings.map(b => {
                                        if (b.id === booking.id) return { ...b, status: 'No show' as const };
                                        return b;
                                      });
                                      onUpdateBookings(updated);
                                      triggerToast(`Đã chuyển đơn ${booking.id} sang trạng thái No Show.`);
                                    }
                                  }}
                                  className="py-2 px-2.5 border border-purple-300 text-purple-800 hover:bg-purple-50 text-[10px] uppercase font-bold tracking-wider transition-all cursor-pointer text-center"
                                >
                                  No Show
                                </button>
                                <button
                                  onClick={() => {
                                    const confirmAction = confirm('Bạn muốn thực hiện hủy lịch đặt của khách này? Toàn bộ phòng trống của resort sẽ tự động hoàn trả lại hệ thống.');
                                    if (confirmAction) {
                                      onCancelBooking(booking.id);
                                      triggerToast(`Đã huỷ đặt phòng và hoàn số lượng phòng thành công cho đơn ${booking.id}.`);
                                    }
                                  }}
                                  className="py-2 px-2.5 border border-red-250 text-red-700 hover:bg-rose-50 text-[10px] uppercase font-bold tracking-wider transition-all cursor-pointer text-center"
                                >
                                  Huỷ phòng
                                </button>
                              </>
                            )}

                            {effectiveStatus === 'No show' && (
                              <>
                                <button
                                  onClick={() => {
                                    const confirmAction = confirm('Xác nhận cập nhật khách nhận phòng trễ / hoàn tất Checkout?');
                                    if (confirmAction) {
                                      const updated = bookings.map(b => {
                                        if (b.id === booking.id) return { ...b, status: 'Completed' as const };
                                        return b;
                                      });
                                      onUpdateBookings(updated);
                                      triggerToast(`Đã cập nhật đơn ${booking.id} sang Đã Check out.`);
                                    }
                                  }}
                                  className="flex-grow py-2 bg-emerald-800 text-white text-[10px] uppercase font-bold tracking-wider hover:bg-emerald-700 transition-all cursor-pointer text-center"
                                >
                                  Xác Nhận Checkout Trễ
                                </button>
                                <button
                                  onClick={() => {
                                    const confirmAction = confirm('Xác nhận hủy đơn No Show này?');
                                    if (confirmAction) {
                                      onCancelBooking(booking.id);
                                      triggerToast(`Đã hủy đơn No Show ${booking.id}.`);
                                    }
                                  }}
                                  className="py-2 px-3 border border-rose-300 text-rose-700 hover:bg-rose-50 text-[10px] uppercase font-bold tracking-wider transition-all cursor-pointer text-center"
                                >
                                  Hủy Đơn
                                </button>
                              </>
                            )}

                            {(effectiveStatus === 'Completed' || effectiveStatus === 'Cancelled') && (
                              <div className="text-[10px] font-mono text-slate-500 py-1 italic">
                                Trạng thái đơn đã cố định ({badgeInfo.label}).
                              </div>
                            )}
                          </div>
                        </div>

                      </div>
                    );
                  })}

                {bookings.filter(b => {
                  const q = searchBookingQuery.toLowerCase();
                  const matchesSearch = 
                    b.id.toLowerCase().includes(q) || 
                    b.roomName.toLowerCase().includes(q) ||
                    (b.guestName && b.guestName.toLowerCase().includes(q)) || 
                    (b.guestEmail && b.guestEmail.toLowerCase().includes(q)) ||
                    b.roomType.toLowerCase().includes(q);
                  const effectiveStatus = getBookingStatus(b);
                  const matchesStatus = statusFilter === 'All' || effectiveStatus === statusFilter;
                  return matchesSearch && matchesStatus;
                }).length === 0 && (
                  <div className="p-12 text-center text-slate-400 bg-white border border-[#1A1A1A]/10 italic">
                    Không có lịch đặt phòng nào phù hợp với chế độ lọc hiện tại.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 7: SYSTEM SETTINGS (SMTP CONFIG AND LOG ACTIONS) */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-serif italic text-[#1A1A1A]">Cấu Hình Hòm Thư &amp; SMTP Hệ Thống</h3>
                <p className="text-xs text-[#1A1A1A]/60 mt-1 font-light">Cập nhật hòm thư nhận Reservation nhận thông báo đặt chỗ, giám sát dòng SMTP gửi đi của hệ thống.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left panel: Reservation Email Form */}
                <div className="lg:col-span-1 border border-[#1A1A1A]/10 bg-[#FAF9F6] p-5 space-y-4">
                  <h4 className="text-xs uppercase tracking-wider font-semibold text-[#1A1A1A]/70 border-b border-[#1A1A1A]/15 pb-2">
                    Thông Tin Hòm Thư Nhận Đặt Phòng
                  </h4>

                  {emailSuccessMsg && (
                    <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-850 text-xs rounded-none flex items-center gap-1.5 animate-pulse">
                      <Check className="w-4 h-4 shrink-0 text-emerald-700" />
                      <span className="font-medium text-emerald-800">{emailSuccessMsg}</span>
                    </div>
                  )}

                  <form onSubmit={handleSaveEmail} className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="block text-[10px] uppercase font-bold text-[#1A1A1A]/65">
                        Email Reservation:
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-2.5 text-[#1A1A1A]/40">
                          <Mail className="w-3.5 h-3.5" />
                        </span>
                        <input
                          type="email"
                          value={emailInput}
                          onChange={(e) => setEmailInput(e.target.value)}
                          placeholder="reservation@lhorizon-resort.com"
                          className="w-full bg-white border border-[#1A1A1A]/15 focus:border-[#1A1A1A] rounded-none py-2 px-3 pl-9 text-xs font-mono outline-none"
                        />
                      </div>
                      <p className="text-[10px] text-[#1A1A1A]/50 italic leading-relaxed">
                        * Mọi yêu cầu đặt phòng mới của khách hàng sẽ tự động gửi một bản sao chi tiết lưu lại tới email này để bộ phận lễ tân thụ lý thông suốt.
                      </p>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2 bg-[#1A1A1A] text-white text-xs uppercase tracking-widest font-semibold hover:bg-[#C5A059] transition-all cursor-pointer rounded-none"
                    >
                      Cập nhật hòm thư
                    </button>
                  </form>

                  <div className="pt-4 border-t border-[#1A1A1A]/5 space-y-2.5 text-xs text-[#1A1A1A]/85">
                    <span className="text-[10px] uppercase tracking-widest text-[#C5A059] font-mono font-bold block">
                      SMTP STATUS
                    </span>
                    <div className="flex justify-between items-center bg-white p-2 border border-[#1A1A1A]/5">
                      <span className="font-semibold flex items-center gap-1.5 text-[11px]">
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
                        <span>Cổng SMTP Mô Phỏng</span>
                      </span>
                      <span className="text-[9px] font-mono text-emerald-700 font-bold uppercase bg-emerald-50 px-1 border border-emerald-100">ONLINE</span>
                    </div>
                  </div>
                </div>

                {/* Right panel: SMTP Delivery Logs monitoring */}
                <div className="lg:col-span-2 border border-[#1A1A1A]/10 bg-[#FAF9F6] p-5 flex flex-col justify-between">
                  <div className="flex justify-between items-center border-b border-[#1A1A1A]/10 pb-2">
                    <h4 className="text-xs uppercase tracking-wider font-semibold text-[#1A1A1A]/70">
                      Giám Sát Delivery Thư Tự Động
                    </h4>
                    {emailLogs.length > 0 && (
                      <button
                        onClick={onClearLogs}
                        className="px-2 py-1 border border-red-200 hover:bg-rose-50 text-[10px] uppercase tracking-wider text-rose-600 font-bold transition-all flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        Xóa Nhật Ký Mail
                      </button>
                    )}
                  </div>

                  {emailLogs.length === 0 ? (
                    <div className="flex-grow flex flex-col items-center justify-center text-center p-6 border border-dashed border-[#1A1A1A]/10 my-4 space-y-2">
                      <div className="w-10 h-10 rounded-full bg-[#C5A059]/5 border border-[#C5A059]/15 flex items-center justify-center text-[#C5A059]">
                        <Mail className="w-4 h-4" />
                      </div>
                      <p className="text-[11px] font-bold text-[#1A1A1A]/75">Hộp thư chưa nhận biên lai nào</p>
                      <p className="text-[10px] text-[#1A1A1A]/50 max-w-sm font-light">
                        Tiến hành thực hiện giao dịch đặt phòng tại danh mục phòng nghỉ, mail xác nhận sẽ ngay lập tức được trigger &amp; lập log tại đây.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1 my-3">
                      {emailLogs.map((log) => (
                        <div key={log.id} className="border border-[#1A1A1A]/10 bg-white p-3.5 space-y-2">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 border-b border-[#1A1A1A]/5 pb-1.5 text-[9px] font-mono">
                            <span className={log.type === 'customer' ? 'text-blue-700 font-bold' : 'text-amber-700 font-bold'}>
                              {log.type === 'customer' ? '👤 KHÁCH HÀNG' : '🏢 RESERVATION'}
                            </span>
                            <span className="text-[#1A1A1A]/50">{log.timestamp}</span>
                          </div>

                          <div className="text-[10px] font-mono text-[#1A1A1A]/70 line-clamp-1">
                            <span className="font-bold">Gửi đến:</span> {log.to}
                          </div>

                          <div className="text-[10px] font-medium text-[#C5A059] italic font-serif line-clamp-1">
                            {log.subject}
                          </div>

                          <div className="p-2 bg-[#FAF9F6] border-l-2 border-l-[#C5A059] text-[10px] text-[#1A1A1A]/80 whitespace-pre-line leading-relaxed max-h-[100px] overflow-y-auto font-mono">
                            {log.body}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: LOYALTY TIERS CONFIGURATION */}
          {activeTab === 'tiers' && (
            <div className="space-y-6">
              <div className="border-b border-[#1A1A1A]/10 pb-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <h3 className="text-xl font-serif italic text-[#1A1A1A]">Cấu Hình Bậc Hội Viên &amp; Quyền Lợi Ưu Đãi Đặt Phòng</h3>
                  <p className="text-xs text-[#1A1A1A]/60 font-light mt-1">
                    Điều chỉnh mức điểm tích lũy (AP) tối thiểu, tỷ lệ giảm giá phòng nghỉ và mô tả các đặc quyền cao cấp áp dụng cho từng hạng thành viên (Standard, Silver, Gold, Platinum, Diamond).
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleResetTiers}
                    className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-semibold uppercase tracking-wider rounded-none flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Khôi Phục Mặc Định</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveTiers}
                    className="px-5 py-2 bg-[#1A1A1A] hover:bg-[#C5A059] text-white text-xs font-semibold uppercase tracking-wider rounded-none flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Lưu Cấu Hình Tất Cả</span>
                  </button>
                </div>
              </div>

              {/* Form cards for each tier */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {tiersForm.map((tier, idx) => (
                  <div key={tier.name} className="bg-white border border-[#1A1A1A]/15 p-5 shadow-sm rounded-none space-y-4 relative">
                    <div className="flex items-center justify-between border-b border-[#1A1A1A]/10 pb-3">
                      <div className="flex items-center gap-2">
                        <span className="p-2 bg-[#1A1A1A]/5 text-[#C5A059] border border-[#1A1A1A]/10">
                          <Award className="w-4 h-4" />
                        </span>
                        <div>
                          <span className="text-[10px] uppercase tracking-widest font-mono text-[#1A1A1A]/50 block">BẬC {idx + 1}</span>
                          <h4 className="text-base font-serif italic font-bold text-[#1A1A1A]">{tier.name}</h4>
                        </div>
                      </div>
                      <span className="text-xs font-bold font-mono px-2.5 py-1 bg-[#C5A059]/10 text-[#C5A059] border border-[#C5A059]/30">
                        Giảm {Math.round(tier.discountRate * 100)}%
                      </span>
                    </div>

                    <div className="space-y-3.5">
                      <div>
                        <label className="text-[11px] uppercase tracking-wider font-semibold text-[#1A1A1A]/70 block mb-1">
                          Điểm Tích Lũy Tối Thiểu (AP)
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={tier.minPoints}
                          onChange={(e) => {
                            const val = Math.max(0, parseInt(e.target.value) || 0);
                            const updated = [...tiersForm];
                            updated[idx] = { ...updated[idx], minPoints: val };
                            setTiersForm(updated);
                          }}
                          className="w-full bg-[#FDFCFB] border border-[#1A1A1A]/20 py-2 px-3 text-xs outline-none focus:border-[#1A1A1A] rounded-none font-mono font-bold text-[#1A1A1A]"
                        />
                        <p className="text-[10px] text-[#1A1A1A]/50 mt-1">Đạt đủ số điểm này sẽ tự động nâng lên hạng {tier.name}</p>
                      </div>

                      <div>
                        <label className="text-[11px] uppercase tracking-wider font-semibold text-[#1A1A1A]/70 block mb-1">
                          Tỷ Lệ Giảm Giá Đặt Phòng (%)
                        </label>
                        <div className="relative flex items-center">
                          <input
                            type="number"
                            min="0"
                            max="100"
                            step="1"
                            value={Math.round(tier.discountRate * 100)}
                            onChange={(e) => {
                              const val = Math.min(100, Math.max(0, parseFloat(e.target.value) || 0));
                              const updated = [...tiersForm];
                              updated[idx] = { ...updated[idx], discountRate: val / 100 };
                              setTiersForm(updated);
                            }}
                            className="w-full bg-[#FDFCFB] border border-[#1A1A1A]/20 py-2 px-3 text-xs outline-none focus:border-[#1A1A1A] rounded-none font-mono font-bold text-[#1A1A1A] pr-8"
                          />
                          <span className="absolute right-3 text-xs font-bold text-[#1A1A1A]/60">%</span>
                        </div>
                        <p className="text-[10px] text-[#1A1A1A]/50 mt-1">Tự động chiết khấu vào tổng tiền hóa đơn đặt phòng</p>
                      </div>

                      <div>
                        <label className="text-[11px] uppercase tracking-wider font-semibold text-[#1A1A1A]/70 block mb-1">
                          Mô Tả Quyền Lợi &amp; Ưu Đãi Đặc Quyền
                        </label>
                        <textarea
                          rows={3}
                          value={tier.exclusiveDeal}
                          onChange={(e) => {
                            const updated = [...tiersForm];
                            updated[idx] = { ...updated[idx], exclusiveDeal: e.target.value };
                            setTiersForm(updated);
                          }}
                          className="w-full bg-[#FDFCFB] border border-[#1A1A1A]/20 p-2.5 text-xs outline-none focus:border-[#1A1A1A] rounded-none font-sans text-[#1A1A1A] leading-relaxed"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Live Preview Comparison Table */}
              <div className="bg-[#F9F7F4] border border-[#1A1A1A]/15 p-6 rounded-none space-y-4">
                <div className="flex items-center gap-2 text-[#1A1A1A]">
                  <Sparkles className="w-4 h-4 text-[#C5A059]" />
                  <h4 className="text-sm font-serif italic font-bold">Mô Phỏng Thực Tế Ưu Đãi Đặt Phòng Đêm Nghỉ (Ví dụ: 2.000.000 VNĐ)</h4>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#1A1A1A]/15 bg-white">
                        <th className="py-2.5 px-3 font-semibold text-[#1A1A1A]">Bậc Hội Viên</th>
                        <th className="py-2.5 px-3 font-semibold text-[#1A1A1A]">Điều Kiện Mức Điểm</th>
                        <th className="py-2.5 px-3 font-semibold text-[#1A1A1A]">Mức Chiết Khấu</th>
                        <th className="py-2.5 px-3 font-semibold text-[#1A1A1A]">Số Tiền Được Giảm</th>
                        <th className="py-2.5 px-3 font-semibold text-[#1A1A1A]">Giá Sau Giảm</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1A1A1A]/10">
                      {tiersForm.map((t) => {
                        const samplePrice = 2000000;
                        const discountVal = samplePrice * t.discountRate;
                        const finalVal = samplePrice - discountVal;
                        return (
                          <tr key={t.name} className="hover:bg-white/60">
                            <td className="py-2.5 px-3 font-serif italic font-bold text-[#1A1A1A]">{t.name}</td>
                            <td className="py-2.5 px-3 font-mono text-[#1A1A1A]/80">{t.minPoints.toLocaleString()} AP</td>
                            <td className="py-2.5 px-3 font-mono font-bold text-[#C5A059]">{Math.round(t.discountRate * 100)}%</td>
                            <td className="py-2.5 px-3 font-mono text-emerald-700 font-semibold">-{discountVal.toLocaleString()} VNĐ</td>
                            <td className="py-2.5 px-3 font-mono font-bold text-[#1A1A1A]">{finalVal.toLocaleString()} VNĐ</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

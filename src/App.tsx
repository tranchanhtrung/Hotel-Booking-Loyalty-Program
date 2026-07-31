import React, { useState, useEffect } from 'react';
import { Room, Member, Booking, FilterOptions, LoyaltyTier } from './types';
import { HOTEL_ROOMS, LOYALTY_TIERS } from './data';
import Header from './components/Header';
import Filters from './components/Filters';
import RoomCard from './components/RoomCard';
import LoyaltyDashboard from './components/LoyaltyDashboard';
import BookingHistory from './components/BookingHistory';
import BookingModal from './components/BookingModal';
import AdminPanel from './components/AdminPanel';
import { Star, ShieldAlert, Gift, StarHalf, Compass, MessageSquareIcon, LogIn, UserPlus, Sparkle, ShieldCheck } from 'lucide-react';

export default function App() {
  // Navigation active tab
  const [activeSection, setActiveSection] = useState<'rooms' | 'loyalty' | 'history' | 'settings' | 'admin'>('rooms');

  // Hotel Operative Settings
  const [reservationEmail, setReservationEmail] = useState('reservation@lhorizon-resort.com');
  const [emailLogs, setEmailLogs] = useState<Array<{
    id: string;
    timestamp: string;
    to: string;
    type: 'customer' | 'hotel';
    subject: string;
    body: string;
    bookingId: string;
  }>>([]);

  // Member Status (initialized logged in with User's real email)
  const [member, setMember] = useState<Member>({
    isLoggedIn: true,
    fullName: 'Trần Chánh Trung',
    email: 'tranchanhtrung@gmail.com',
    phone: '0901234567',
    points: 750, // Starts at Gold (500 pts standard)
    tier: 'Gold',
    joinedDate: '2026-06-15'
  });

  // Dynamic Hotel settings, policies, promotions, rooms, and registered loyalty members lists
  const [rooms, setRooms] = useState<Room[]>(HOTEL_ROOMS);
  
  const [hotelInfo, setHotelInfo] = useState({
    name: "Aurora Grand Resort",
    tagline: "Thiên đường nghỉ mát sang trọng bên bờ vịnh",
    description: "Hệ thống 10 dòng phòng nghỉ mát chuẩn 5 sao được phối ngắm tinh tế giữa kiến trúc biệt thự mái ngói cổ truyền và nội thất đương đại lịch lãm.",
    address: "Bãi biển Aurora, Bán đảo Sơn Trà, Đà Nẵng, Việt Nam",
    coverImage: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=80"
  });

  const [systemRules, setSystemRules] = useState({
    checkInTime: "14:00 (Nhận phòng)",
    checkOutTime: "12:00 (Trả phòng)",
    cancellationPolicy: "Quý khách được quyền hủy phòng hoặc thay đổi lịch lưu trú hoàn toàn MIỄN PHÍ trước giờ Check-in (14:00 ngày nhận phòng) tối thiểu 24 tiếng. Quá hạn phạt 1 đêm đầu tiên.",
    depositPolicy: "Bảo lãnh bằng thẻ tín dụng trực tuyến, cam kết không thu tiền trước cho đến khi khách làm thủ tục check-in thực tế.",
    petPolicy: "Cho phép chó mèo nhỏ dưới 10kg có rọ mõm kèm phụ phí dịch vụ dọn dẹp vệ sinh phòng 150.000 VNĐ."
  });

  const [promotions, setPromotions] = useState([
    { id: "promo-1", code: "SUMMER26", desc: "Giảm giá 15% tổng hóa đơn cho dịp lễ hội mùa hè", rate: 0.15, active: true },
    { id: "promo-2", code: "AUR WELCOME", desc: "Chào mừng thành viên mới đăng nhập nhanh giảm thêm 100.000đ", rate: 0.1, active: true }
  ]);

  const [membersList, setMembersList] = useState<Member[]>([
    { isLoggedIn: false, fullName: "Trần Chánh Trung", email: "tranchanhtrung@gmail.com", phone: "0901234567", points: 3200, tier: "Diamond", joinedDate: "2026-06-15" }
  ]);

  const [loyaltyTiers, setLoyaltyTiers] = useState<LoyaltyTier[]>(LOYALTY_TIERS);

  // Active redeemed vouchers available to match checkout price
  const [activeRedeemedVouchers, setActiveRedeemedVouchers] = useState<Array<{ id: string; desc: string; discount: number }>>([
    { id: 'voc-init-1', desc: 'E-Voucher chào đón thành viên mới giảm giá đặt phòng 100.000đ', discount: 100000 }
  ]);

  // Bookings state initialized with seed data to make the app interactive and dynamic immediately
  const [bookings, setBookings] = useState<Booking[]>([
    {
      id: 'LHN-24418',
      roomId: 'room-1',
      roomName: 'Standard Double Cozy (King Bed Cao Cấp)',
      roomType: 'Phòng Đôi Tiêu Chuẩn',
      roomPrice: 1250000,
      image: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=800&q=80',
      checkIn: '2026-08-15',
      checkOut: '2026-08-18',
      nights: 3,
      totalGuests: 2,
      originalAmount: 3750000,
      discountAmount: 375000,
      pointsRedeemed: 0,
      pointsRedeemedValue: 0,
      finalAmount: 3375000,
      earnedPoints: 337,
      paymentMethod: 'Đơn thanh toán Online Visa',
      paymentCardLast4: '1154',
      bookingTime: '2026-07-28 10:15:20',
      status: 'Upcoming',
      guestName: 'Trần Chánh Trung',
      guestPhone: '0901234567',
      guestEmail: 'tranchantrung@gmail.com'
    },
    {
      id: 'AUR-55124',
      roomId: 'room-2',
      roomName: 'Standard Double Cozy',
      roomType: 'Phòng Đôi Tiêu Chuẩn',
      roomPrice: 1250000,
      image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80',
      checkIn: '2026-06-10',
      checkOut: '2026-06-12',
      nights: 2,
      totalGuests: 2,
      originalAmount: 2500000,
      discountAmount: 250000,
      pointsRedeemed: 0,
      pointsRedeemedValue: 0,
      finalAmount: 2250000,
      earnedPoints: 225,
      paymentMethod: 'Đơn thanh toán Online Visa',
      paymentCardLast4: '4321',
      bookingTime: '2026-06-08 14:32:10',
      status: 'Completed',
      guestName: 'Nguyễn Văn An',
      guestPhone: '0912345678',
      guestEmail: 'nguyenvanan@gmail.com'
    },
    {
      id: 'AUR-91255',
      roomId: 'room-4',
      roomName: 'Deluxe Suite King Supreme',
      roomType: 'Phòng Deluxe Giường King',
      roomPrice: 2100000,
      image: 'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=800&q=80',
      checkIn: '2026-07-01',
      checkOut: '2026-07-03',
      nights: 2,
      totalGuests: 2,
      originalAmount: 4200000,
      discountAmount: 420000,
      pointsRedeemed: 0,
      pointsRedeemedValue: 0,
      finalAmount: 3780000,
      earnedPoints: 378,
      paymentMethod: 'Đơn thanh toán Online Mastercard',
      paymentCardLast4: '8812',
      bookingTime: '2026-06-20 09:12:44',
      status: 'Upcoming',
      guestName: 'Lê Hoàng Hải',
      guestPhone: '0987654321',
      guestEmail: 'hoanghai.le@gmail.com'
    },
    {
      id: 'AUR-88301',
      roomId: 'room-7',
      roomName: 'Ocean View Premium Sunset',
      roomType: 'Phòng Cao Cấp Hướng Biển',
      roomPrice: 3900000,
      image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80',
      checkIn: '2026-07-10',
      checkOut: '2026-07-12',
      nights: 2,
      totalGuests: 2,
      originalAmount: 7800000,
      discountAmount: 780000,
      pointsRedeemed: 0,
      pointsRedeemedValue: 0,
      finalAmount: 7020000,
      earnedPoints: 0,
      paymentMethod: 'Thẻ tín dụng Visa',
      paymentCardLast4: '9901',
      bookingTime: '2026-07-05 16:20:00',
      status: 'Cancelled',
      guestName: 'Phạm Thị Minh',
      guestPhone: '0933445566',
      guestEmail: 'minh.pham@gmail.com'
    }
  ]);

  // Master Check-In / Check-Out selected dates matching requested filter flow
  const [checkIn, setCheckIn] = useState('2026-06-25');
  const [checkOut, setCheckOut] = useState('2026-06-26');

  // Static blocked periods for premium rooms to make availability search lively and responsive
  const STATIC_BLOCKED_PERIODS = [
    { roomId: 'room-1', checkIn: '2026-06-23', checkOut: '2026-06-26' },
    { roomId: 'room-1', checkIn: '2026-07-10', checkOut: '2026-07-13' },
    { roomId: 'room-3', checkIn: '2026-06-26', checkOut: '2026-06-29' },
    { roomId: 'room-5', checkIn: '2026-06-24', checkOut: '2026-06-27' },
    { roomId: 'room-8', checkIn: '2026-06-25', checkOut: '2026-06-27' },
    { roomId: 'room-10', checkIn: '2026-07-04', checkOut: '2026-07-08' },
  ];

  // Helper check function to find if room is currently available
  const isRoomAvailable = (roomId: string) => {
    // Overbooking protection: check physical room vacancy/quantity level
    const targetRoom = rooms.find(r => r.id === roomId);
    if (targetRoom && targetRoom.isOutOfOrder) {
      return false;
    }
    if (targetRoom && targetRoom.quantity !== undefined && targetRoom.quantity <= 0) {
      return false;
    }

    const sA = new Date(checkIn).getTime();
    const eA = new Date(checkOut).getTime();
    
    // Check if dates are selected or invalid
    if (isNaN(sA) || isNaN(eA) || sA >= eA) return false;

    // 1. Check against static mock blocked periods
    const isStaticBlocked = STATIC_BLOCKED_PERIODS.some(period => {
      if (period.roomId !== roomId) return false;
      const sB = new Date(period.checkIn).getTime();
      const eB = new Date(period.checkOut).getTime();
      return sA < eB && eA > sB; // Date overlap
    });

    if (isStaticBlocked) return false;

    // 2. Check against user's active custom booked list
    const isUserBlocked = bookings.some(booking => {
      if (booking.roomId !== roomId || booking.status !== 'Upcoming') return false;
      const sB = new Date(booking.checkIn).getTime();
      const eB = new Date(booking.checkOut).getTime();
      return sA < eB && eA > sB;
    });

    return !isUserBlocked;
  };

  // Modal handlers
  const [selectedRoomForBooking, setSelectedRoomForBooking] = useState<Room | null>(null);
  const [authModal, setAuthModal] = useState<{ isOpen: boolean; mode: 'login' | 'register' | 'admin-login' }>({
    isOpen: false,
    mode: 'login'
  });

  // Local signup states
  const [authFormName, setAuthFormName] = useState('');
  const [authFormEmail, setAuthFormEmail] = useState('');
  const [authFormPhone, setAuthFormPhone] = useState('');
  const [authFormPassword, setAuthFormPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Google Account Chooser state
  const [showGoogleChooser, setShowGoogleChooser] = useState(false);
  const [googleCustomEmail, setGoogleCustomEmail] = useState('');
  const [googleCustomName, setGoogleCustomName] = useState('');
  const [showAddGoogleForm, setShowAddGoogleForm] = useState(false);
  const [savedGoogleAccounts, setSavedGoogleAccounts] = useState<{
    name: string;
    email: string;
    avatarBg: string;
    role: string;
    points: number;
    tier: 'Standard' | 'Silver' | 'Gold' | 'Platinum' | 'Diamond';
    isAdmin?: boolean;
  }[]>([]);

  // Save/Load state with LocalStorage for persistence
  useEffect(() => {
    const savedMember = localStorage.getItem('aurora_member');
    const savedBookings = localStorage.getItem('aurora_bookings');
    const savedVouchers = localStorage.getItem('aurora_vouchers');
    const savedHotelEmail = localStorage.getItem('aurora_hotel_reservation_email');
    const savedEmailLogs = localStorage.getItem('aurora_hotel_email_logs');

    if (savedMember) setMember(JSON.parse(savedMember));
    if (savedBookings) setBookings(JSON.parse(savedBookings));
    if (savedVouchers) setActiveRedeemedVouchers(JSON.parse(savedVouchers));
    if (savedHotelEmail) setReservationEmail(savedHotelEmail);
    if (savedEmailLogs) setEmailLogs(JSON.parse(savedEmailLogs));

    // Dynamic admin settings loading
    const savedRooms = localStorage.getItem('aurora_hotel_rooms');
    const savedInfo = localStorage.getItem('aurora_hotel_info');
    const savedRules = localStorage.getItem('aurora_hotel_rules');
    const savedPromos = localStorage.getItem('aurora_hotel_promotions');
    const savedMembersList = localStorage.getItem('aurora_hotel_members_list');
    const savedLoyaltyTiers = localStorage.getItem('aurora_hotel_loyalty_tiers');

    if (savedRooms) setRooms(JSON.parse(savedRooms));
    if (savedInfo) setHotelInfo(JSON.parse(savedInfo));
    if (savedRules) setSystemRules(JSON.parse(savedRules));
    if (savedPromos) setPromotions(JSON.parse(savedPromos));
    if (savedMembersList) setMembersList(JSON.parse(savedMembersList));
    if (savedLoyaltyTiers) setLoyaltyTiers(JSON.parse(savedLoyaltyTiers));

    // Load saved Google accounts on machine
    const savedGoogleAccs = localStorage.getItem('aurora_saved_google_accounts');
    const defaultGoogleAccs = [
      { name: 'Trần Chánh Trung', email: 'tranchanhtrung@gmail.com', avatarBg: 'bg-emerald-600', role: 'Thành viên Diamond', points: 3200, tier: 'Diamond' as const },
      { name: 'Quản lý Khách sạn L\'Horizon', email: 'admin@lhorizon-resort.com', avatarBg: 'bg-rose-600', role: 'Ban điều hành (Admin)', points: 9999, tier: 'Diamond' as const, isAdmin: true },
      { name: 'Ban quản trị L\'Horizon', email: 'admin@horizon-resort.com', avatarBg: 'bg-rose-700', role: 'Ban điều hành (Admin)', points: 9999, tier: 'Diamond' as const, isAdmin: true }
    ];

    if (savedGoogleAccs) {
      const parsed = JSON.parse(savedGoogleAccs);
      // Filter out unwanted mock accounts that aren't the user's or admin's
      const unwantedEmails = ['mai.nguyen@gmail.com', 'mai.nguyen@example.com', 'nam.le@gmail.com', 'nam.le@example.com', 'ngoc.pham@gmail.com', 'ngoc.pham@example.com'];
      const filtered = parsed.filter((acc: any) => !unwantedEmails.includes(acc.email.trim().toLowerCase()));
      
      const merged = [...filtered];
      defaultGoogleAccs.forEach(defAcc => {
        const exists = merged.some(acc => acc.email.trim().toLowerCase() === defAcc.email.trim().toLowerCase());
        if (!exists) {
          merged.push(defAcc);
        }
      });
      setSavedGoogleAccounts(merged);
      localStorage.setItem('aurora_saved_google_accounts', JSON.stringify(merged));
    } else {
      setSavedGoogleAccounts(defaultGoogleAccs);
      localStorage.setItem('aurora_saved_google_accounts', JSON.stringify(defaultGoogleAccs));
    }
  }, []);

  const persistSavedGoogleAccounts = (updated: typeof savedGoogleAccounts) => {
    setSavedGoogleAccounts(updated);
    localStorage.setItem('aurora_saved_google_accounts', JSON.stringify(updated));
  };

  const handleRemoveSavedGoogleAccount = (emailToRemove: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = savedGoogleAccounts.filter(acc => acc.email.trim().toLowerCase() !== emailToRemove.trim().toLowerCase());
    persistSavedGoogleAccounts(updated);
  };

  const saveToLocalStorage = (newMember: Member, newBookings: Booking[], newVouchers: any[], currentHotelEmail?: string, currentEmailLogs?: any[]) => {
    localStorage.setItem('aurora_member', JSON.stringify(newMember));
    localStorage.setItem('aurora_bookings', JSON.stringify(newBookings));
    localStorage.setItem('aurora_vouchers', JSON.stringify(newVouchers));
    if (currentHotelEmail !== undefined) {
      localStorage.setItem('aurora_hotel_reservation_email', currentHotelEmail);
    } else {
      localStorage.setItem('aurora_hotel_reservation_email', reservationEmail);
    }
    if (currentEmailLogs !== undefined) {
      localStorage.setItem('aurora_hotel_email_logs', JSON.stringify(currentEmailLogs));
    } else {
      localStorage.setItem('aurora_hotel_email_logs', JSON.stringify(emailLogs));
    }
  };

  const persistRoomsList = (updatedRooms: Room[]) => {
    setRooms(updatedRooms);
    localStorage.setItem('aurora_hotel_rooms', JSON.stringify(updatedRooms));
  };

  const persistHotelInfo = (updatedInfo: any) => {
    setHotelInfo(updatedInfo);
    localStorage.setItem('aurora_hotel_info', JSON.stringify(updatedInfo));
  };

  const persistSystemRules = (updatedRules: any) => {
    setSystemRules(updatedRules);
    localStorage.setItem('aurora_hotel_rules', JSON.stringify(updatedRules));
  };

  const persistPromotions = (updatedPromos: any[]) => {
    setPromotions(updatedPromos);
    localStorage.setItem('aurora_hotel_promotions', JSON.stringify(updatedPromos));
  };

  const persistMembersList = (updatedMembers: Member[]) => {
    setMembersList(updatedMembers);
    localStorage.setItem('aurora_hotel_members_list', JSON.stringify(updatedMembers));
  };

  const persistLoyaltyTiers = (updatedTiers: LoyaltyTier[]) => {
    setLoyaltyTiers(updatedTiers);
    localStorage.setItem('aurora_hotel_loyalty_tiers', JSON.stringify(updatedTiers));
  };

  const getTierForPoints = (pts: number) => {
    const sorted = [...loyaltyTiers].sort((a, b) => a.minPoints - b.minPoints);
    let matched: any = 'Standard';
    for (const t of sorted) {
      if (pts >= t.minPoints) {
        matched = t.name;
      }
    }
    return matched;
  };

  // Auth Operations
  const handleLogout = () => {
    const defaultMember = {
      isLoggedIn: false,
      fullName: '',
      email: '',
      phone: '',
      points: 0,
      tier: 'Standard' as const,
      joinedDate: ''
    };
    setMember(defaultMember);
    setActiveRedeemedVouchers([]);
    saveToLocalStorage(defaultMember, bookings, []);
  };

  const handleGoogleSignIn = () => {
    setShowGoogleChooser(true);
    setAuthError('');
  };

  const handleGoogleSignUp = () => {
    setShowGoogleChooser(true);
    setAuthError('');
  };

  const handleSelectGoogleAccount = (selectedAcc: { name: string; email: string; points: number; tier: 'Standard' | 'Silver' | 'Gold' | 'Platinum' | 'Diamond'; avatarBg?: string; isAdmin?: boolean }) => {
    const emailLower = selectedAcc.email.trim().toLowerCase();

    const isAdminEmail = emailLower === 'admin' || emailLower === 'admin@lhorizon-resort.com' || emailLower === 'admin@horizon-resort.com';
    if (selectedAcc.isAdmin || isAdminEmail) {
      if (authModal.mode === 'register') {
        setAuthError('Không thể đăng ký tài khoản Quản trị viên mới bằng Google.');
        return;
      }
      handleAdminSignInSubmit(emailLower);
      setShowGoogleChooser(false);
      return;
    }

    // Check if member already exists in membersList
    const existingMember = membersList.find(m => m.email.trim().toLowerCase() === emailLower);

    if (authModal.mode === 'login') {
      // --- LOGIN MODE ---
      if (existingMember) {
        // Load existing member state
        const memberUser: Member = {
          ...existingMember,
          isLoggedIn: true
        };
        setMember(memberUser);

        const savedVouchersStr = localStorage.getItem(`aurora_vouchers_${emailLower}`);
        const savedVouchers = savedVouchersStr ? JSON.parse(savedVouchersStr) : [
          { id: 'voc-init-1', desc: 'E-Voucher chào đón thành viên mới giảm giá đặt phòng 100.000đ', discount: 100000 }
        ];
        setActiveRedeemedVouchers(savedVouchers);
        saveToLocalStorage(memberUser, bookings, savedVouchers);

        setAuthModal({ isOpen: false, mode: 'login' });
        setShowGoogleChooser(false);
        setAuthError('');
      } else {
        setAuthError('Tài khoản Google này chưa đăng ký làm Hội viên. Vui lòng quay lại, chọn "Mua Thẻ Hội Viên Miễn Phí" để Đăng ký, hoặc dùng mục "Sử dụng một tài khoản khác" để khởi tạo!');
      }
    } else {
      // --- REGISTER MODE ---
      if (existingMember) {
        // Already registered, automatically log in and notify
        const memberUser: Member = {
          ...existingMember,
          isLoggedIn: true
        };
        setMember(memberUser);

        const savedVouchersStr = localStorage.getItem(`aurora_vouchers_${emailLower}`);
        const savedVouchers = savedVouchersStr ? JSON.parse(savedVouchersStr) : [
          { id: 'voc-init-1', desc: 'E-Voucher chào đón thành viên mới giảm giá đặt phòng 100.000đ', discount: 100000 }
        ];
        setActiveRedeemedVouchers(savedVouchers);
        saveToLocalStorage(memberUser, bookings, savedVouchers);

        setAuthModal({ isOpen: false, mode: 'login' });
        setShowGoogleChooser(false);
        setAuthError('');
        alert(`Tài khoản Google này (${emailLower}) đã được đăng ký thành viên từ trước. Hệ thống đã tự động Đăng Nhập cho bạn.`);
      } else {
        // Register brand new member
        const newGoogleUser: Member = {
          isLoggedIn: true,
          fullName: selectedAcc.name,
          email: emailLower,
          phone: '0901234567',
          points: selectedAcc.points || 100, // Starts with respective points or 100 as welcome gift
          tier: selectedAcc.tier || 'Standard',
          joinedDate: new Date().toISOString().split('T')[0],
          isAdmin: false
        };

        setMember(newGoogleUser);
        persistMembersList([newGoogleUser, ...membersList]);

        // Save account to machine list if not already saved
        const isAlreadySaved = savedGoogleAccounts.some(acc => acc.email.trim().toLowerCase() === emailLower);
        if (!isAlreadySaved) {
          const bgColors = ['bg-emerald-600', 'bg-amber-600', 'bg-pink-600', 'bg-sky-600', 'bg-indigo-600', 'bg-purple-600'];
          const randomBg = selectedAcc.avatarBg || bgColors[Math.floor(Math.random() * bgColors.length)];
          const newSavedAcc = {
            name: newGoogleUser.fullName,
            email: emailLower,
            avatarBg: randomBg,
            role: `Thành viên ${newGoogleUser.tier}`,
            points: newGoogleUser.points,
            tier: newGoogleUser.tier,
            isAdmin: false
          };
          persistSavedGoogleAccounts([...savedGoogleAccounts, newSavedAcc]);
        }

        const startingVouchers = [
          { id: 'voc-init-1', desc: 'E-Voucher chào đón thành viên mới giảm giá đặt phòng 100.000đ', discount: 100000 }
        ];
        setActiveRedeemedVouchers(startingVouchers);
        saveToLocalStorage(newGoogleUser, bookings, startingVouchers);

        setAuthModal({ isOpen: false, mode: 'login' });
        setShowGoogleChooser(false);
        setAuthError('');
        alert(`Chúc mừng! Bạn đã Đăng Ký thành công thẻ Hội Viên ${newGoogleUser.tier} bằng Google (${emailLower}) và nhận được điểm thưởng chào mừng.`);
      }
    }
  };

  const handleCreateCustomGoogleAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!googleCustomName.trim() || !googleCustomEmail.trim()) {
      setAuthError('Vui lòng nhập đầy đủ Tên và Email Google!');
      return;
    }

    const emailLower = googleCustomEmail.trim().toLowerCase();

    // Directly intercept admin login via Google Custom form as well!
    const isAdminEmail = emailLower === 'admin' || emailLower === 'admin@lhorizon-resort.com' || emailLower === 'admin@horizon-resort.com';
    if (isAdminEmail) {
      if (authModal.mode === 'register') {
        setAuthError('Không thể đăng ký tài khoản Quản trị viên mới bằng Google.');
        return;
      }
      handleAdminSignInSubmit(emailLower);
      setShowGoogleChooser(false);
      setGoogleCustomName('');
      setGoogleCustomEmail('');
      setAuthError('');
      return;
    }

    const existingMember = membersList.find(m => m.email.trim().toLowerCase() === emailLower);

    if (authModal.mode === 'login') {
      // --- LOGIN MODE ---
      if (existingMember) {
        const memberUser: Member = {
          ...existingMember,
          isLoggedIn: true
        };
        setMember(memberUser);

        // Save account to machine list if not already saved
        const isAlreadySaved = savedGoogleAccounts.some(acc => acc.email.trim().toLowerCase() === emailLower);
        if (!isAlreadySaved) {
          const bgColors = ['bg-emerald-600', 'bg-amber-600', 'bg-pink-600', 'bg-sky-600', 'bg-indigo-600', 'bg-purple-600'];
          const randomBg = bgColors[Math.floor(Math.random() * bgColors.length)];
          const newSavedAcc = {
            name: memberUser.fullName,
            email: emailLower,
            avatarBg: randomBg,
            role: `Thành viên ${memberUser.tier}`,
            points: memberUser.points,
            tier: memberUser.tier,
            isAdmin: false
          };
          persistSavedGoogleAccounts([...savedGoogleAccounts, newSavedAcc]);
        }

        const savedVouchersStr = localStorage.getItem(`aurora_vouchers_${emailLower}`);
        const savedVouchers = savedVouchersStr ? JSON.parse(savedVouchersStr) : [
          { id: 'voc-init-1', desc: 'E-Voucher chào đón thành viên mới giảm giá đặt phòng 100.000đ', discount: 100000 }
        ];
        setActiveRedeemedVouchers(savedVouchers);
        saveToLocalStorage(memberUser, bookings, savedVouchers);

        setAuthModal({ isOpen: false, mode: 'login' });
        setShowGoogleChooser(false);
        setGoogleCustomName('');
        setGoogleCustomEmail('');
        setAuthError('');
      } else {
        setAuthError('Tài khoản Google này chưa đăng ký làm Hội viên. Vui lòng quay lại, chọn "Mua Thẻ Hội Viên Miễn Phí" để Đăng ký!');
      }
    } else {
      // --- REGISTER MODE ---
      if (existingMember) {
        const memberUser: Member = {
          ...existingMember,
          isLoggedIn: true
        };
        setMember(memberUser);

        const savedVouchersStr = localStorage.getItem(`aurora_vouchers_${emailLower}`);
        const savedVouchers = savedVouchersStr ? JSON.parse(savedVouchersStr) : [
          { id: 'voc-init-1', desc: 'E-Voucher chào đón thành viên mới giảm giá đặt phòng 100.000đ', discount: 100000 }
        ];
        setActiveRedeemedVouchers(savedVouchers);
        saveToLocalStorage(memberUser, bookings, savedVouchers);

        setAuthModal({ isOpen: false, mode: 'login' });
        setShowGoogleChooser(false);
        setAuthError('');
        alert(`Tài khoản Google này (${emailLower}) đã được đăng ký thành viên từ trước. Hệ thống đã tự động Đăng Nhập cho bạn.`);
      } else {
        // Register new custom Google user
        const newGoogleUser: Member = {
          isLoggedIn: true,
          fullName: googleCustomName.trim(),
          email: emailLower,
          phone: '0909998887',
          points: 100, // Welcome gift
          tier: 'Standard',
          joinedDate: new Date().toISOString().split('T')[0],
          isAdmin: false
        };

        setMember(newGoogleUser);
        persistMembersList([newGoogleUser, ...membersList]);

        // Save account to machine list if not already saved
        const isAlreadySaved = savedGoogleAccounts.some(acc => acc.email.trim().toLowerCase() === emailLower);
        if (!isAlreadySaved) {
          const bgColors = ['bg-emerald-600', 'bg-amber-600', 'bg-pink-600', 'bg-sky-600', 'bg-indigo-600', 'bg-purple-600'];
          const randomBg = bgColors[Math.floor(Math.random() * bgColors.length)];
          const newSavedAcc = {
            name: newGoogleUser.fullName,
            email: emailLower,
            avatarBg: randomBg,
            role: 'Thành viên Standard',
            points: 100,
            tier: 'Standard' as const
          };
          persistSavedGoogleAccounts([...savedGoogleAccounts, newSavedAcc]);
        }

        const startingVouchers = [
          { id: 'voc-init-1', desc: 'E-Voucher chào đón thành viên mới giảm giá đặt phòng 100.000đ', discount: 100000 }
        ];
        setActiveRedeemedVouchers(startingVouchers);
        saveToLocalStorage(newGoogleUser, bookings, startingVouchers);

        setAuthModal({ isOpen: false, mode: 'login' });
        setShowGoogleChooser(false);
        setGoogleCustomName('');
        setGoogleCustomEmail('');
        setAuthError('');
        alert(`Chúc mừng! Bạn đã Đăng Ký thành công thẻ Hội Viên Standard bằng Google (${emailLower}) và nhận được 100 điểm thưởng chào mừng.`);
      }
    }
  };

  const handleAdminSignInSubmit = (email: string = 'admin@lhorizon-resort.com') => {
    const adminUser: Member = {
      isLoggedIn: true,
      fullName: 'Ban Điều Hành L\'Horizon',
      email: email,
      phone: '19001100',
      points: 9999,
      tier: 'Diamond',
      joinedDate: '2026-01-01',
      isAdmin: true
    };
    setMember(adminUser);
    setActiveSection('admin'); // direct redirect straight to the admin workspace!
    setAuthModal({ isOpen: false, mode: 'login' });
    setAuthError('');
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (authModal.mode === 'login') {
      if (!authFormEmail.trim() || !authFormPassword.trim()) {
        setAuthError('Vui lòng điền đầy đủ email và mật khẩu!');
        return;
      }

      const emailInput = authFormEmail.trim().toLowerCase();
      const passwordInput = authFormPassword.trim();

      // Directly intercept admin login via the normal login form!
      if (emailInput === 'admin' || emailInput === 'admin@lhorizon-resort.com' || emailInput === 'admin@horizon-resort.com') {
        const isPasswordAdmin = passwordInput === 'admin123' || passwordInput === 'admin' || passwordInput === '123456';
        if (isPasswordAdmin) {
          handleAdminSignInSubmit(emailInput === 'admin' ? 'admin@lhorizon-resort.com' : emailInput);
          // Reset form fields
          setAuthFormEmail('');
          setAuthFormPassword('');
          setAuthError('');
        } else {
          setAuthError('Sai mật khẩu bảo vệ Ban điều hành!');
        }
        return;
      }

      // Check if email already exists in membersList
      const existingMember = membersList.find(m => m.email.trim().toLowerCase() === emailInput);
      if (existingMember) {
        const activeUser = {
          ...existingMember,
          isLoggedIn: true
        };
        setMember(activeUser);

        const startingVouchers = [
          { id: 'voc-init-1', desc: 'E-Voucher chào đón thành viên mới giảm giá đặt phòng 100.000đ', discount: 100000 }
        ];
        setActiveRedeemedVouchers(startingVouchers);
        saveToLocalStorage(activeUser, bookings, startingVouchers);
        setAuthModal({ isOpen: false, mode: 'login' });
        
        // Reset form
        setAuthFormEmail('');
        setAuthFormPassword('');
        setAuthError('');
      } else {
        // Simulate generic demo signin, populate mock customer with 150 points (Silver)
        const mockMember: Member = {
          isLoggedIn: true,
          fullName: authFormEmail.split('@')[0].toUpperCase(),
          email: authFormEmail,
          phone: '0987654321',
          points: 150,
          tier: 'Silver',
          joinedDate: '2026-06-22',
          isAdmin: false
        };
        setMember(mockMember);

        // Save to membersList
        persistMembersList([mockMember, ...membersList]);
        
        const startingVouchers = [
          { id: 'voc-init-1', desc: 'E-Voucher chào đón thành viên mới giảm giá đặt phòng 100.000đ', discount: 100000 }
        ];
        setActiveRedeemedVouchers(startingVouchers);

        saveToLocalStorage(mockMember, bookings, startingVouchers);
        setAuthModal({ isOpen: false, mode: 'login' });
        // Reset form
        setAuthFormEmail('');
        setAuthFormPassword('');
        setAuthError('');
      }
    } else {
      if (!authFormName.trim() || !authFormEmail.trim() || !authFormPhone.trim()) {
        setAuthError('Vui lòng điền đầy đủ các trường thông tin bắt buộc.');
        return;
      }

      // Register new, award welcome 100 AP points instantly!
      const newMember: Member = {
        isLoggedIn: true,
        fullName: authFormName,
        email: authFormEmail,
        phone: authFormPhone,
        points: 100, // Starts with 100 points to redeem first voucher instantly!
        tier: 'Standard',
        joinedDate: '2026-06-22',
        isAdmin: false
      };
      setMember(newMember);

      // Save to membersList
      const exists = membersList.some(m => m.email === newMember.email);
      if (!exists) {
        persistMembersList([newMember, ...membersList]);
      }
      
      const startingVouchers = [
        { id: 'voc-init-1', desc: 'E-Voucher chào đón thành viên mới giảm giá đặt phòng 100.000đ', discount: 100000 }
      ];
      setActiveRedeemedVouchers(startingVouchers);

      saveToLocalStorage(newMember, bookings, startingVouchers);
      setAuthModal({ isOpen: false, mode: 'register' });
      
      // Reset form
      setAuthFormName('');
      setAuthFormEmail('');
      setAuthFormPhone('');
      setAuthFormPassword('');
      setAuthError('');
    }
  };

  // Redeeming vouchers operation
  const handleRedeemPoints = (pointsCost: number, rewardDescription: string, discountValue: number) => {
    if (member.points < pointsCost) return;

    const updatedPoints = member.points - pointsCost;
    const nextTierName = getTierForPoints(updatedPoints);

    const updatedMember = {
      ...member,
      points: updatedPoints,
      tier: nextTierName
    };

    const newVoucher = {
      id: `voc-${Date.now()}`,
      desc: rewardDescription,
      discount: discountValue
    };

    const updatedVouchers = [...activeRedeemedVouchers, newVoucher];

    setMember(updatedMember);
    setActiveRedeemedVouchers(updatedVouchers);
    saveToLocalStorage(updatedMember, bookings, updatedVouchers);
  };

  // Spend/Use vouchers at checkout
  const handleUseVoucher = (voucherId: string) => {
    const updatedVouchers = activeRedeemedVouchers.filter(v => v.id !== voucherId);
    setActiveRedeemedVouchers(updatedVouchers);
    saveToLocalStorage(member, bookings, updatedVouchers);
  };

  // New reservation booked successfully
  const handleBookingSuccess = (newBooking: Booking) => {
    const updatedBookings = [newBooking, ...bookings];
    
    // Member receives reservation points immediately
    const pointsAwarded = newBooking.earnedPoints;
    const updatedPoints = member.isLoggedIn ? member.points + pointsAwarded : 0;
    
    // Match tier level
    const matchedTier = member.isLoggedIn ? getTierForPoints(updatedPoints) : 'Standard';

    const updatedMember = member.isLoggedIn 
      ? {
          ...member,
          points: updatedPoints,
          tier: matchedTier
        }
      : member;

    // Automatically generate reservation emails sent to registered Customer and Hotel Reservation
    const timestampStr = new Date().toLocaleString('vi-VN');
    const guestEmailAddr = newBooking.guestEmail || member.email || 'guest@example.com';
    const guestNameStr = newBooking.guestName || member.fullName || 'Khách quý';
    const guestPhoneStr = newBooking.guestPhone || member.phone || 'N/A';
    const guestNotesStr = newBooking.guestNotes ? `\nGhi chú thêm từ khách hàng: "${newBooking.guestNotes}"` : '';

    // Customer email description
    const customerEmailBody = `Kính gửi Ông/Bà ${guestNameStr},\n\n` + 
      `L'Horizon Boutique Resort chân thành cảm ơn quý khách đã tin tưởng và lựa chọn dịch vụ lưu trú cao cấp của chúng tôi. Chúng tôi xin xác nhận yêu cầu đặt phòng trực tuyến của quý khách với chi tiết như sau:\n\n` +
      `▪️ Mã xác nhận đặt chỗ (Booking ID): ${newBooking.id}\n` +
      `▪️ Hạng phòng đã chọn: ${newBooking.roomName}\n` +
      `▪️ Loại hình phòng: ${newBooking.roomType}\n` +
      `▪️ Thời gian lưu trú: ${newBooking.nights} đêm (${newBooking.checkIn} đến ${newBooking.checkOut})\n` +
      `▪️ Số lượng khách lưu trú: ${newBooking.totalGuests} người lớn\n` +
      `▪️ Họ và tên người liên hệ: ${guestNameStr}\n` +
      `▪️ Số điện thoại di động: ${guestPhoneStr}\n` +
      `▪️ Đăng ký Email: ${guestEmailAddr}${guestNotesStr}\n` +
      `▪️ Trạng thái giao dịch: Bảo lãnh bằng Thẻ tín dụng (CHƯA CHARGE)\n` +
      `▪️ Thẻ tín dụng bảo lãnh giữ chỗ: Visa **** ${newBooking.paymentCardLast4}\n\n` +
      `💵 BẢO LÃNH GIÁ TRỊ & THANH TOÁN:\n` +
      `  - Tổng giá gốc: ${newBooking.originalAmount.toLocaleString()} VNĐ\n` +
      `  - Chiết khấu ưu đãi thành viên (${updatedMember.tier}): -${newBooking.discountAmount.toLocaleString()} VNĐ\n` +
      `  - Tổng số tiền thực nộp tại khách sạn: ${newBooking.finalAmount.toLocaleString()} VNĐ (Cam kết CHƯA charge thẻ tín dụng của khách hàng vào lúc này)\n` +
      `  - Điểm thưởng tích lũy cộng thêm: +${newBooking.earnedPoints} AP\n\n` +
      `⚜️ CHÍNH SÁCH HỦY PHÒNG:\n` +
      `  - Quý khách được quyền hủy phòng hoặc thay đổi lịch lưu trú hoàn toàn MIỄN PHÍ trước giờ Check-in (14:00 ngày nhận phòng) tối thiểu 24 tiếng.\n` +
      `  - Mọi trường hợp hủy trễ hạn hoặc No-show sẽ áp dụng chế tài bảo lãnh phòng tương đương đêm lưu trú đầu tiên.\n\n` +
      `Đội ngũ quản gia Butler L'Horizon rất vinh hạnh và nồng nhiệt tự hào chờ đón sự hiện diện của quý khách tại thiên đường nghỉ mát Aurora Grand Resort!\n\n` +
      `Trân trọng kính thư,\n` +
      `L'Horizon Boutique Operations Department`;

    // Hotel booking log description
    const hotelEmailBody = `THÔNG BÁO CHO BỘ PHẬN ĐẶT PHÒNG KHÁCH SẠN (RESERVATION DEPARTMENT)\n\n` +
      `Hệ thống vừa tiếp nhận 01 yêu cầu ĐẶT PHÒNG NEW ONLINE GUARANTEED BOOKING trên trang chủ L'Horizon Resort. Lễ tân vui lòng cập nhật hệ thống PMS khách sạn và liên hệ xác nhận sớm nhất:\n\n` +
      `▪️ Mã số Booking: ${newBooking.id}\n` +
      `▪️ Hạng phòng: ${newBooking.roomName}\n` +
      `▪️ Phân loại: ${newBooking.roomType}\n` +
      `▪️ Check-in: ${newBooking.checkIn} | Check-out: ${newBooking.checkOut} (${newBooking.nights} đêm)\n` +
      `▪️ Số lượng khách: ${newBooking.totalGuests} khách\n` +
      `▪️ Họ tên khách hàng: ${guestNameStr}\n` +
      `▪️ Số điện thoại liên lạc: ${guestPhoneStr}\n` +
      `▪️ Địa chỉ Email khách hàng: ${guestEmailAddr}${guestNotesStr}\n` +
      `▪️ Phương thức bảo lãnh: Thẻ tín dụng Visa giữ chỗ trực tuyến (Đuôi thẻ **** ${newBooking.paymentCardLast4})\n` +
      `▪️ Doanh thu thực tế: ${newBooking.finalAmount.toLocaleString()} VNĐ (Thanh toán trực tiếp tại quầy check-in)\n\n` +
      `⚠️ Hướng dẫn xử lý nghiệp vụ:\n` +
      `  1. Vui lòng lock phòng mã hạng này trên hệ thống nội bộ.\n` +
      `  2. Soạn thông điệp đón tiếp, quà tặng Chào mừng khách sạn (Champagne & Sô cô la) nếu khách thuộc phân khúc VIP Gold/Platinum/Diamond.\n` +
      `  3. Tuyệt đối không tự ý charge thẻ bảo lãnh của khách trừ khi có vi phạm chính sách hủy phòng trễ hạn (No-show).\n\n` +
      `Thời gian ghi nhận giao dịch: ${timestampStr}\n` +
      `L'Horizon Automated Reservation Mailer System`;

    const customerLog = {
      id: `log-cust-${Date.now()}`,
      timestamp: timestampStr,
      to: guestEmailAddr,
      type: 'customer' as const,
      subject: `[L'Horizon Resort] Thư Xác Nhận Đặt Phòng Thành Công (Booking ID: ${newBooking.id})`,
      body: customerEmailBody,
      bookingId: newBooking.id
    };

    const hotelLog = {
      id: `log-hotel-${Date.now() + 1}`,
      timestamp: timestampStr,
      to: reservationEmail,
      type: 'hotel' as const,
      subject: `[RESERVATION REQUEST] Đặt phòng mới trực tuyến (${newBooking.id} - ${guestNameStr})`,
      body: hotelEmailBody,
      bookingId: newBooking.id
    };

    const updatedLogs = [customerLog, hotelLog, ...emailLogs];
    setEmailLogs(updatedLogs);

    // Subtract 1 from room quantity for dynamic overbooking prevention
    const updatedRooms = rooms.map(room => {
      if (room.id === newBooking.roomId) {
        return {
          ...room,
          quantity: Math.max(0, (room.quantity ?? 10) - 1)
        };
      }
      return room;
    });
    persistRoomsList(updatedRooms);

    setBookings(updatedBookings);
    setMember(updatedMember);
    saveToLocalStorage(updatedMember, updatedBookings, activeRedeemedVouchers, reservationEmail, updatedLogs);
  };

  // Cancel upcoming reservation
  const handleCancelBooking = (bookingId: string) => {
    const targetBooking = bookings.find(b => b.id === bookingId);
    if (!targetBooking) return;

    // Remove earned points from target
    const pointsToDeduct = targetBooking.earnedPoints;
    const updatedPoints = member.isLoggedIn ? Math.max(0, member.points - pointsToDeduct) : 0;

    const matchedTier = member.isLoggedIn ? getTierForPoints(updatedPoints) : 'Standard';

    const updatedMember = member.isLoggedIn 
      ? { ...member, points: updatedPoints, tier: matchedTier }
      : member;

    const updatedBookings = bookings.map(b => {
      if (b.id === bookingId) {
        return { ...b, status: 'Cancelled' as const };
      }
      return b;
    });

    // Return the room inventory
    const updatedRooms = rooms.map(room => {
      if (room.id === targetBooking.roomId) {
        return {
          ...room,
          quantity: (room.quantity ?? 10) + 1
        };
      }
      return room;
    });
    persistRoomsList(updatedRooms);

    setBookings(updatedBookings);
    setMember(updatedMember);
    saveToLocalStorage(updatedMember, updatedBookings, activeRedeemedVouchers);
  };

  // Review & Rating loyalty additions
  const handleAddReviewPoints = (pointsEarned: number, feedbackMsg: string) => {
    if (!member.isLoggedIn) return;

    const updatedPoints = member.points + pointsEarned;
    const matchedTier = getTierForPoints(updatedPoints);

    const updatedMember = {
      ...member,
      points: updatedPoints,
      tier: matchedTier
    };

    setMember(updatedMember);
    
    // Alter target bookings to prevent infinite review loops (Completed item to other mock text trigger)
    const updatedBookings = bookings.map(b => {
      if (b.status === 'Completed') {
        return { ...b, hasReviewed: true };
      }
      return b;
    });

    setBookings(updatedBookings);
    saveToLocalStorage(updatedMember, updatedBookings, activeRedeemedVouchers);
  };

  // Filtering Rooms implementation
  const filteredRooms = rooms.filter(room => isRoomAvailable(room.id));

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-400 selection:text-slate-950">
      
      {/* Header component */}
      <Header
        member={member}
        onLogout={handleLogout}
        onOpenAuthModal={(mode) => setAuthModal({ isOpen: true, mode })}
        onNavigate={(section) => setActiveSection(section)}
        activeSection={activeSection}
      />

      {/* Main Grid Viewport */}
      <main className="flex-grow py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        {activeSection === 'rooms' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            
            {/* Elegant Hero Banner */}
            <div className="relative rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 p-8 sm:p-12 text-center space-y-4">
              <div className="absolute inset-0 bg-cover bg-center opacity-15" style={{ backgroundImage: `url('${hotelInfo.coverImage}')` }} />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
              
              <div className="relative space-y-3 max-w-2xl mx-auto">
                <span className="text-xs font-bold font-mono text-amber-400 uppercase tracking-widest block">
                  ⚜ {hotelInfo.tagline.toUpperCase()}
                </span>
                <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white font-sans">
                  Kỳ Nghỉ Trong Mơ Tại <br />
                  <span className="bg-gradient-to-r from-amber-400 via-amber-200 to-yellow-500 bg-clip-text text-transparent">
                    {hotelInfo.name}
                  </span>
                </h1>
                <p className="text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
                  {hotelInfo.description}
                </p>
              </div>
            </div>

            {/* Interactive Date-based Availability Selector */}
            <Filters
              checkIn={checkIn}
              checkOut={checkOut}
              onCheckInChange={setCheckIn}
              onCheckOutChange={setCheckOut}
              totalAvailableCount={filteredRooms.length}
              rooms={rooms}
              bookings={bookings}
            />

            {/* Rooms Grid */}
            <div className="space-y-4">
              <div className="flex justify-between items-center text-xs text-slate-500">
                <span>Tìm thấy <strong className="text-amber-450 text-amber-400 font-mono text-sm">{filteredRooms.length}</strong> / {rooms.length} loại phòng available ( trống lịch )</span>
                <span>Đặt phòng an toàn • Thanh toán thẻ trực tuyến 256-bit SSL</span>
              </div>

              {filteredRooms.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6.5">
                  {filteredRooms.map(room => (
                    <RoomCard
                      key={room.id}
                      room={room}
                      member={member}
                      onBookClick={(r) => setSelectedRoomForBooking(r)}
                    />
                  ))}
                </div>
              ) : (
                <div className="bg-slate-900 border border-slate-800 p-12 rounded-2xl text-center space-y-4">
                  <p className="text-slate-400 text-sm">Rất tiếc, tất cả các hạng phòng đều đã được đặt kín lịch trong mốc ngày này.</p>
                  <button
                    onClick={() => {
                      setCheckIn('2026-06-25');
                      setCheckOut('2026-06-26');
                    }}
                    className="px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold rounded-none text-xs uppercase tracking-wider"
                  >
                    Xem mốc ngày khác còn phòng trống
                  </button>
                </div>
              )}
            </div>

          </div>
        )}

        {/* Loyalty Program Section */}
        {activeSection === 'loyalty' && (
          <LoyaltyDashboard
            member={member}
            onOpenAuthModal={(mode) => setAuthModal({ isOpen: true, mode })}
            onRedeemPoints={handleRedeemPoints}
            activeRedeemedVouchers={activeRedeemedVouchers}
            loyaltyTiers={loyaltyTiers}
          />
        )}

        {/* Booking history Section */}
        {activeSection === 'history' && (
          <BookingHistory
            bookings={bookings}
            member={member}
            onCancelBooking={handleCancelBooking}
            onAddReviewPoints={handleAddReviewPoints}
          />
        )}

        {/* Hotel Admin Panel Workspace Segment */}
        {activeSection === 'admin' && member.isLoggedIn && member.isAdmin && (
          <AdminPanel
            rooms={rooms}
            onUpdateRooms={persistRoomsList}
            members={membersList}
            onUpdateMembers={persistMembersList}
            bookings={bookings}
            onCancelBooking={handleCancelBooking}
            onUpdateBookings={(updatedBookings) => {
              setBookings(updatedBookings);
              saveToLocalStorage(member, updatedBookings, activeRedeemedVouchers, reservationEmail, emailLogs);
            }}
            hotelInfo={hotelInfo}
            onUpdateHotelInfo={persistHotelInfo}
            systemRules={systemRules}
            onUpdateSystemRules={persistSystemRules}
            promotions={promotions}
            onUpdatePromotions={persistPromotions}
            reservationEmail={reservationEmail}
            onReservationEmailChange={(newEmail) => {
              setReservationEmail(newEmail);
              saveToLocalStorage(member, bookings, activeRedeemedVouchers, newEmail, emailLogs);
            }}
            emailLogs={emailLogs}
            onClearLogs={() => {
              setEmailLogs([]);
              saveToLocalStorage(member, bookings, activeRedeemedVouchers, reservationEmail, []);
            }}
            loyaltyTiers={loyaltyTiers}
            onUpdateLoyaltyTiers={persistLoyaltyTiers}
          />
        )}
      </main>

      {/* Footer copyright */}
      <footer className="bg-slate-950 border-t border-slate-900 py-6 text-center text-xs text-slate-500 font-mono mt-12">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span>© 1998 - 2026 AURORA LUXURY HOTEL GROUP. ALL RIGHTS RESERVED.</span>
          <div className="flex space-x-4">
            <a href="#" className="hover:text-slate-350">Điều khoản sử dụng</a>
            <a href="#" className="hover:text-slate-350">Chính sách bảo mật thẻ</a>
          </div>
        </div>
      </footer>

      {/* SECURE ONLINE BOOKING MODAL */}
      {selectedRoomForBooking && (
        <BookingModal
          room={selectedRoomForBooking}
          member={member}
          onClose={() => setSelectedRoomForBooking(null)}
          onBookingSuccess={handleBookingSuccess}
          activeRedeemedVouchers={activeRedeemedVouchers}
          onUseVoucher={handleUseVoucher}
          initialCheckIn={checkIn}
          initialCheckOut={checkOut}
          bookings={bookings}
          loyaltyTiers={loyaltyTiers}
        />
      )}

      {/* AUTH LOGIN/REGISTER POPUP DIALOG */}
      {authModal.isOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md p-6 relative overflow-hidden text-slate-100 animate-fadeIn">
            <button
              onClick={() => {
                setAuthModal({ ...authModal, isOpen: false });
                setAuthError('');
                setShowGoogleChooser(false);
                setShowAddGoogleForm(false);
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-white text-xs outline-none cursor-pointer"
            >
              đóng
            </button>

            {showGoogleChooser ? (
              <div className="space-y-5">
                {/* Google Title */}
                <div className="text-center space-y-2">
                  <div className="flex justify-center mb-1">
                    <svg className="w-9 h-9" viewBox="0 0 24 24">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                    </svg>
                  </div>
                  <h3 className="text-base font-bold text-slate-100">
                    {authModal.mode === 'register' ? 'Đăng Ký nhanh bằng Google' : 'Đăng Nhập nhanh bằng Google'}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    {authModal.mode === 'register' 
                      ? 'Chọn tài khoản Google hoạt động trên máy bạn để Đăng Ký hội viên' 
                      : 'Chọn tài khoản Google để Đăng Nhập hội viên'}
                  </p>
                </div>

                {authError && (
                  <p className="text-xs text-[#E53E3E] bg-rose-500/10 p-3 rounded-lg mb-2 text-center font-medium">
                    {authError}
                  </p>
                )}

                {/* Google Account List */}
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {savedGoogleAccounts.length === 0 ? (
                    <div className="text-center py-6 text-slate-500 text-xs font-mono">
                      Chưa có tài khoản Google nào được lưu trên máy này
                    </div>
                  ) : (
                    savedGoogleAccounts.map((acc, index) => (
                      <div
                        key={index}
                        className="w-full flex items-center justify-between gap-2 p-2 rounded-xl border border-slate-800 bg-slate-850/40 hover:bg-slate-800 hover:border-slate-750 transition-all text-left group"
                      >
                        <button
                          type="button"
                          onClick={() => handleSelectGoogleAccount(acc as any)}
                          className="flex-1 flex items-center gap-3 text-left min-w-0 outline-none cursor-pointer bg-transparent border-none py-1 px-1.5"
                        >
                          <div className={`w-8 h-8 rounded-full ${acc.avatarBg} flex items-center justify-center text-xs font-bold text-white uppercase shrink-0`}>
                            {acc.name.charAt(0)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5 justify-between">
                              <p className="text-xs font-semibold text-slate-200 truncate group-hover:text-amber-400 transition-colors">{acc.name}</p>
                              {acc.isAdmin && (
                                <span className="text-[8px] bg-rose-500/15 border border-rose-500/30 text-rose-400 font-mono font-bold px-1.5 py-0.5 uppercase tracking-wide shrink-0">Admin</span>
                              )}
                            </div>
                            <p className="text-[10px] text-slate-400 truncate">{acc.email}</p>
                            <p className="text-[9px] text-[#C5A059] font-mono mt-0.5">{acc.role} • {acc.points} pts</p>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={(e) => handleRemoveSavedGoogleAccount(acc.email, e)}
                          title="Xoá khỏi thiết bị này"
                          className="mr-2 p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all cursor-pointer opacity-40 group-hover:opacity-100 shrink-0"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    ))
                  )}
                </div>

                {/* Or Custom Google Account simulation */}
                <div className="pt-3 border-t border-slate-800/85">
                  {!showAddGoogleForm ? (
                    <button
                      type="button"
                      onClick={() => setShowAddGoogleForm(true)}
                      className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-dashed border-slate-700 bg-slate-850/20 hover:bg-slate-850/40 hover:border-amber-500/50 text-slate-300 hover:text-white text-xs font-semibold transition-all cursor-pointer"
                    >
                      <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/>
                      </svg>
                      <span>{authModal.mode === 'register' ? 'Sử dụng một tài khoản khác để đăng ký' : 'Sử dụng một tài khoản khác'}</span>
                    </button>
                  ) : (
                    <div className="space-y-3 animate-fadeIn">
                      <div className="flex items-center justify-between px-1">
                        <span className="text-[10px] uppercase tracking-wider font-mono text-slate-400 font-semibold">
                          {authModal.mode === 'register' ? 'Đăng ký tài khoản Google mới' : 'Kết nối tài khoản Google khác'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setShowAddGoogleForm(false)}
                          className="text-[10px] text-amber-500 hover:text-amber-400 transition-colors underline bg-transparent border-none cursor-pointer font-semibold"
                        >
                          Thu gọn
                        </button>
                      </div>

                      <form onSubmit={handleCreateCustomGoogleAccount} className="space-y-3 bg-slate-950/25 p-3 rounded-2xl border border-slate-800/65">
                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <label className="text-[9px] text-slate-400 font-sans uppercase">Họ và Tên</label>
                            <input
                              type="text"
                              required
                              value={googleCustomName}
                              onChange={(e) => setGoogleCustomName(e.target.value)}
                              placeholder="Ví dụ: Lê Anh Tuấn"
                              className="w-full bg-slate-800/50 border border-slate-750 focus:border-amber-450 rounded-lg py-1.5 px-2.5 text-xs outline-none transition-all placeholder-slate-500"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[9px] text-slate-400 font-sans uppercase">Email Google</label>
                            <input
                              type="email"
                              required
                              value={googleCustomEmail}
                              onChange={(e) => setGoogleCustomEmail(e.target.value)}
                              placeholder="user@gmail.com"
                              className="w-full bg-slate-800/50 border border-slate-750 focus:border-amber-450 rounded-lg py-1.5 px-2.5 text-xs outline-none transition-all placeholder-slate-500 font-mono"
                            />
                          </div>
                        </div>

                        <button
                          type="submit"
                          className="w-full py-1.5 bg-slate-100 hover:bg-white text-slate-950 font-bold text-[10px] uppercase tracking-widest rounded-lg transition-all cursor-pointer"
                        >
                          {authModal.mode === 'register' ? '🚀 Kết Nối & Đăng Ký Google' : '🚀 Kết Nối & Đăng Nhập Google'}
                        </button>
                      </form>
                    </div>
                  )}
                </div>

                {/* Back button */}
                <div className="text-center pt-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setShowGoogleChooser(false);
                      setAuthError('');
                      setShowAddGoogleForm(false);
                    }}
                    className="text-xs text-slate-400 hover:text-white transition-colors underline cursor-pointer"
                  >
                    Quay lại cổng đăng nhập thông thường
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Auth Title & Description */}
                <div className="text-center space-y-1.5 mb-6">
                  <span className="text-[10px] uppercase tracking-widest text-[#C5A059] font-mono font-bold">
                    Cổng xác thực Hội Viên Aurora Grand
                  </span>
                  <h2 className="text-lg font-bold">
                    {authModal.mode === 'login' 
                      ? 'Đăng Nhập Tài Khoản' 
                      : 'Mua Thẻ Hội Viên Miễn Phí'}
                  </h2>
                </div>

                {authError && (
                  <p className="text-xs text-[#E53E3E] bg-rose-500/10 p-3 rounded-lg mb-4 text-center font-medium">
                    {authError}
                  </p>
                )}

                {/* Quick login button using google email */}
                {authModal.mode === 'login' && (
                  <div className="mb-5 space-y-2">
                    <button
                      type="button"
                      onClick={handleGoogleSignIn}
                      className="w-full flex items-center justify-center gap-2.5 py-3 bg-[#1A1A1A] border border-slate-800 hover:border-amber-400 text-slate-100 hover:text-white transition-all text-sm font-bold rounded-xl cursor-pointer shadow-sm group"
                    >
                      <svg className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" viewBox="0 0 24 24">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                      </svg>
                      <span>Đăng Nhập Nhanh bằng Google</span>
                    </button>

                    <div className="flex items-center text-slate-500 text-[10px] uppercase tracking-wider py-1.5">
                      <div className="flex-grow border-t border-slate-800"></div>
                      <span className="px-2.5 font-mono text-[9px] text-slate-400">Hoặc dùng email đăng ký</span>
                      <div className="flex-grow border-t border-slate-800"></div>
                    </div>
                  </div>
                )}

                {/* Quick register button using google email */}
                {authModal.mode === 'register' && (
                  <div className="mb-5 space-y-2">
                    <button
                      type="button"
                      onClick={handleGoogleSignUp}
                      className="w-full flex items-center justify-center gap-2.5 py-3 bg-[#1A1A1A] border border-slate-800 hover:border-amber-400 text-slate-100 hover:text-white transition-all text-sm font-bold rounded-xl cursor-pointer shadow-sm group"
                    >
                      <svg className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" viewBox="0 0 24 24">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                      </svg>
                      <span>Đăng Ký Nhanh bằng Google</span>
                    </button>

                    <div className="flex items-center text-slate-500 text-[10px] uppercase tracking-wider py-1.5">
                      <div className="flex-grow border-t border-slate-800"></div>
                      <span className="px-2.5 font-mono text-[9px] text-slate-400">Hoặc điền thông tin bên dưới</span>
                      <div className="flex-grow border-t border-slate-800"></div>
                    </div>
                  </div>
                )}

                {/* Fields form */}
                <form onSubmit={handleAuthSubmit} className="space-y-4">
                  {authModal.mode === 'register' && (
                    <div className="space-y-1">
                      <label className="text-xs text-slate-400 font-medium font-sans">Họ và Tên chủ thẻ</label>
                      <input
                        type="text"
                        value={authFormName}
                        onChange={(e) => setAuthFormName(e.target.value)}
                        placeholder="Nguyễn Văn A"
                        className="w-full bg-slate-800/60 border border-slate-750 focus:border-amber-450 rounded-xl py-2 px-3.5 text-sm outline-none transition-all placeholder-slate-500"
                      />
                    </div>
                  )}

                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <label className="text-xs text-slate-400 font-medium font-sans">Địa chỉ Email</label>
                      {authModal.mode === 'login' && (
                        <span className="text-[9px] text-amber-500 font-mono">* Nhập "admin" để vào quyền quản trị</span>
                      )}
                    </div>
                    <input
                      type="text"
                      value={authFormEmail}
                      onChange={(e) => setAuthFormEmail(e.target.value)}
                      placeholder="name@gmail.com hoặc 'admin'"
                      className="w-full bg-slate-800/60 border border-slate-750 focus:border-amber-450 rounded-xl py-2 px-3.5 text-sm outline-none transition-all placeholder-slate-500 font-mono text-xs"
                    />
                  </div>

                  {authModal.mode === 'register' && (
                    <div className="space-y-1">
                      <label className="text-xs text-slate-400 font-medium font-sans">Số di động liên hệ</label>
                      <input
                        type="tel"
                        value={authFormPhone}
                        onChange={(e) => setAuthFormPhone(e.target.value)}
                        placeholder="091 234 5678"
                        className="w-full bg-slate-800/60 border border-slate-755 focus:border-amber-455 rounded-xl py-2 px-3.5 text-sm outline-none transition-all placeholder-slate-500"
                      />
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="text-xs text-slate-400 font-medium font-sans">Mật khẩu bảo vệ</label>
                    <input
                      type="password"
                      value={authFormPassword}
                      onChange={(e) => setAuthFormPassword(e.target.value)}
                      placeholder="•••••••• (Admin: admin123)"
                      className="w-full bg-slate-800/60 border border-slate-750 focus:border-amber-450 rounded-xl py-2 px-3.5 text-sm outline-none transition-all placeholder-slate-500 font-mono text-xs"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-amber-300 hover:from-amber-450 hover:to-amber-250 text-slate-950 hover:shadow-lg transition-all text-xs font-bold rounded-xl shadow-md cursor-pointer"
                  >
                    {authModal.mode === 'login' ? 'Đăng Nhập Ngay' : 'Kích Hoạt Tài Khoản & Nhận 100 AP'}
                  </button>
                </form>

                {/* Mode swapper label */}
                <div className="mt-4 pt-4 border-t border-slate-800/80 text-center text-xs space-y-3">
                  {authModal.mode === 'login' ? (
                    <p className="text-slate-400">
                      Chưa có mã thẻ?{' '}
                      <button
                        onClick={() => {
                          setAuthModal({ ...authModal, mode: 'register' });
                          setAuthError('');
                        }}
                        className="text-amber-400 font-bold bg-transparent outline-none cursor-pointer"
                      >
                        Đăng ký thẻ mới miễn phí
                      </button>
                    </p>
                  ) : (
                    <p className="text-slate-400">
                      Đã có tài khoản?{' '}
                      <button
                        onClick={() => {
                          setAuthModal({ ...authModal, mode: 'login' });
                          setAuthError('');
                        }}
                        className="text-amber-400 font-bold bg-transparent outline-none cursor-pointer"
                      >
                        Đăng nhập tại đây
                      </button>
                    </p>
                  )}
                </div>
              </>
            )}

          </div>
        </div>
      )}

    </div>
  );
}

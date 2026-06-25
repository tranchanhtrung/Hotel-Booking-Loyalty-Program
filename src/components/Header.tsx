import React, { useState } from 'react';
import { Member, LoyaltyTier } from '../types';
import { Crown, Sparkles, Award, User, LogOut, LogIn, UserPlus, Star, ChevronDown } from 'lucide-react';
import { LOYALTY_TIERS } from '../data';

interface HeaderProps {
  member: Member;
  onLogout: () => void;
  onOpenAuthModal: (mode: 'login' | 'register') => void;
  onNavigate: (section: 'rooms' | 'loyalty' | 'history' | 'settings' | 'admin') => void;
  activeSection: 'rooms' | 'loyalty' | 'history' | 'settings' | 'admin';
}

export default function Header({ member, onLogout, onOpenAuthModal, onNavigate, activeSection }: HeaderProps) {
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const currentTierInfo = LOYALTY_TIERS.find(t => t.name === member.tier) || LOYALTY_TIERS[0];

  function getTierIcon(tierName: string) {
    switch (tierName) {
      case 'Diamond': return <Crown className="w-4 h-4 text-[#C5A059]" />;
      case 'Platinum': return <Sparkles className="w-4 h-4 text-slate-500" />;
      case 'Gold': return <Sparkles className="w-4 h-4 text-[#C5A059]" />;
      case 'Silver': return <Award className="w-4 h-4 text-slate-400" />;
      default: return <User className="w-4 h-4 text-[#1A1A1A]/40" />;
    }
  }

  // Get user initials for the mockup circle
  const initials = member.fullName 
    ? member.fullName.split(' ').map(n => n?.[0] || '').join('').slice(0, 2).toUpperCase()
    : 'MK';

  return (
    <header className="sticky top-0 z-40 bg-[#FDFCFB]/95 backdrop-blur-md border-b border-[#1A1A1A]/10 text-[#1A1A1A] transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-24">
          
          {/* Logo with Serif Artistic look */}
          <div className="flex flex-col cursor-pointer" onClick={() => onNavigate('rooms')}>
            <span className="text-2xl sm:text-3xl font-serif italic tracking-tighter leading-none text-[#1A1A1A]">L'Horizon</span>
            <span className="text-[10px] uppercase tracking-[0.30em] font-semibold opacity-60 text-[#1A1A1A] mt-1">Aurora Resort</span>
          </div>

          {/* Navigation Links with Serif Italic or Sans tracker look */}
          <nav className="hidden md:flex items-center space-x-8">
            {!member.isAdmin && (
              <>
                <button
                  onClick={() => onNavigate('rooms')}
                  className={`pb-1 text-xs uppercase tracking-widest transition-all duration-200 cursor-pointer ${
                    activeSection === 'rooms'
                      ? 'border-b border-[#1A1A1A] text-[#1A1A1A] font-bold'
                      : 'text-[#1A1A1A]/50 hover:text-[#1A1A1A] font-medium'
                  }`}
                >
                  Danh Sách Phòng
                </button>
                <button
                  onClick={() => onNavigate('loyalty')}
                  className={`pb-1 text-xs uppercase tracking-widest transition-all duration-200 cursor-pointer relative ${
                    activeSection === 'loyalty'
                      ? 'border-b border-[#1A1A1A] text-[#1A1A1A] font-bold'
                      : 'text-[#1A1A1A]/50 hover:text-[#1A1A1A] font-medium'
                  }`}
                >
                  Hội Viên Aurora Loyalty
                  {member.isLoggedIn && (
                    <span className="absolute -top-1 -right-2 flex h-1.5 w-1.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#C5A059] opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#C5A059]"></span>
                    </span>
                  )}
                </button>
                <button
                  onClick={() => onNavigate('history')}
                  className={`pb-1 text-xs uppercase tracking-widest transition-all duration-200 cursor-pointer ${
                    activeSection === 'history'
                      ? 'border-b border-[#1A1A1A] text-[#1A1A1A] font-bold'
                      : 'text-[#1A1A1A]/50 hover:text-[#1A1A1A] font-medium'
                  }`}
                >
                  Quản Lý Lịch Trình
                </button>
              </>
            )}
            {member.isLoggedIn && member.isAdmin && (
              <button
                onClick={() => onNavigate('admin')}
                className={`pb-1 text-xs uppercase tracking-widest transition-all duration-200 cursor-pointer ${
                  activeSection === 'admin'
                    ? 'border-b border-[#C5A059] text-[#C5A059] font-bold'
                    : 'text-[#C5A059]/80 hover:text-[#C5A059] font-bold'
                }`}
              >
                THÔNG TIN RESORT (QUẢN TRỊ)
              </button>
            )}
          </nav>

          {/* Member controls */}
          <div className="flex items-center space-x-6">
            {member.isLoggedIn ? (
              <div className="relative">
                {/* Logged in member badge matching mockup profile style */}
                <button
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                  className="flex items-center gap-4 transition-all duration-250 outline-none cursor-pointer"
                >
                  <div className="flex flex-col items-end text-right">
                    <span className="text-[10px] uppercase tracking-widest text-[#C5A059] font-bold">
                      {member.isAdmin ? 'Ban điều hành' : `Thành viên ${member.tier === 'Standard' ? 'Thường' : member.tier}`}
                    </span>
                    <span className="text-xs font-light italic underline underline-offset-4 text-[#1A1A1A] hover:opacity-80">
                      Chào, {member.fullName}
                    </span>
                  </div>
                  <div className="w-10 h-10 rounded-full border border-[#1A1A1A] flex items-center justify-center font-serif text-[#1A1A1A] bg-[#FDFCFB] hover:bg-[#F9F7F4] shrink-0 transition-colors">
                    {initials}
                  </div>
                </button>

                {/* Dropdown Menu - Styled Elegantly in Light Luxury Theme */}
                {showProfileMenu && (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setShowProfileMenu(false)} />
                    <div className="absolute right-0 mt-3.5 w-72 bg-[#FDFCFB] border border-[#1A1A1A]/10 rounded-none shadow-xl z-40 py-2 divide-y divide-[#1A1A1A]/10 animate-in fade-in slide-in-from-top-3 duration-200 text-[#1A1A1A]">
                      
                      {/* Member summary info card inside menu */}
                      {member.isAdmin ? (
                        <div className="px-5 py-4 bg-[#F9F7F4]">
                          <span className="text-[9px] uppercase tracking-widest text-[#C5A059] font-bold">
                            Ban điều hành L'Horizon
                          </span>
                          <p className="text-xs font-light mt-1.5 opacity-75">Email: {member.email}</p>
                        </div>
                      ) : (
                        <div className="px-5 py-4 bg-[#F9F7F4]">
                          <div className="flex items-center justify-between">
                            <span className="text-[9px] uppercase tracking-widest text-[#C5A059] font-bold">
                              Hạng {member.tier}
                            </span>
                            {member.tier !== 'Standard' && (
                              <span className="text-[10px] text-[#C5A059] italic font-serif">Giảm {currentTierInfo.discountRate * 100}%</span>
                            )}
                          </div>
                          <p className="text-xs font-light mt-1.5 opacity-75">Email: {member.email}</p>
                          
                          <div className="mt-4 flex justify-between items-center bg-[#FDFCFB] px-3 py-2.5 border border-[#1A1A1A]/10">
                            <span className="text-[11px] font-serif italic text-[#1A1A1A]/70">Điểm thưởng (AP):</span>
                            <span className="text-sm font-semibold text-[#1A1A1A] font-mono">
                              {member.points.toLocaleString()} AP
                            </span>
                          </div>
                        </div>
                      )}

                      <div className="py-2.5">
                        {!member.isAdmin && (
                          <>
                            <button
                              onClick={() => {
                                onNavigate('loyalty');
                                setShowProfileMenu(false);
                              }}
                              className="w-full text-left px-5 py-2 text-xs uppercase tracking-wider text-[#1A1A1A]/80 hover:bg-[#1A1A1A]/5 hover:text-[#1A1A1A] transition-colors"
                            >
                              Đặc quyền Hội viên
                            </button>
                            <button
                              onClick={() => {
                                onNavigate('history');
                                setShowProfileMenu(false);
                              }}
                              className="w-full text-left px-5 py-2 text-xs uppercase tracking-wider text-[#1A1A1A]/80 hover:bg-[#1A1A1A]/5 hover:text-[#1A1A1A] transition-colors"
                            >
                              Lịch sử đặt phòng &amp; hoá đơn
                            </button>
                            <button
                              onClick={() => {
                                onNavigate('settings');
                                setShowProfileMenu(false);
                              }}
                              className="w-full text-left px-5 py-2 text-xs uppercase tracking-wider text-[#1A1A1A]/80 hover:bg-[#1A1A1A]/5 hover:text-[#1A1A1A] transition-colors"
                            >
                              Hộp thư &amp; Cài đặt hệ thống
                            </button>
                          </>
                        )}
                        {member.isLoggedIn && member.isAdmin && (
                          <button
                            onClick={() => {
                              onNavigate('admin');
                              setShowProfileMenu(false);
                            }}
                            className="w-full text-left px-5 py-2 text-xs uppercase tracking-wider text-[#C5A059] font-bold hover:bg-[#C5A059]/5 transition-colors"
                          >
                            ⚙️ Quản Trị Khách Sạn
                          </button>
                        )}
                      </div>

                      <div className="py-2.5">
                        <button
                          onClick={() => {
                            onLogout();
                            setShowProfileMenu(false);
                          }}
                          className="w-full text-left px-5 py-2 text-xs uppercase tracking-wider text-rose-700 hover:bg-rose-500/5 transition-colors flex items-center space-x-2"
                        >
                          <LogOut className="w-3.5 h-3.5 text-rose-700" />
                          <span className="font-semibold">Đăng xuất</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => onOpenAuthModal('login')}
                  className="px-4 py-2 text-xs uppercase tracking-widest text-[#1A1A1A] hover:bg-[#1A1A1A]/5 transition-all outline-none cursor-pointer"
                >
                  Đăng nhập
                </button>
                <button
                  onClick={() => onOpenAuthModal('register')}
                  className="px-5 py-2 text-xs uppercase tracking-widest text-white bg-[#1A1A1A] hover:bg-[#C5A059] transition-all outline-none cursor-pointer border border-[#1A1A1A]"
                >
                  Đăng ký thẻ
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

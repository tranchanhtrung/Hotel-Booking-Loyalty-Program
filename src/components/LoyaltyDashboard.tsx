import React, { useState } from 'react';
import { Member, LoyaltyTier } from '../types';
import { LOYALTY_TIERS } from '../data';
import { Award, Crown, Sparkles, User, Info, CheckCircle, TrendingUp, Gift, Heart, Calendar } from 'lucide-react';

interface LoyaltyDashboardProps {
  member: Member;
  onOpenAuthModal: (mode: 'login' | 'register') => void;
  onRedeemPoints: (points: number, rewardDescription: string, discountValue: number) => void;
  activeRedeemedVouchers: Array<{ id: string; desc: string; discount: number }>;
  loyaltyTiers?: LoyaltyTier[];
}

export default function LoyaltyDashboard({ 
  member, 
  onOpenAuthModal, 
  onRedeemPoints, 
  activeRedeemedVouchers,
  loyaltyTiers
}: LoyaltyDashboardProps) {
  const [activeTab, setActiveTab] = useState<'benefits' | 'rewards'>('benefits');
  const [redeemSuccessMsg, setRedeemSuccessMsg] = useState<string | null>(null);

  const tiers = loyaltyTiers && loyaltyTiers.length > 0 ? loyaltyTiers : LOYALTY_TIERS;

  const currentTierInfo = tiers.find(t => t.name === member.tier) || tiers[0];
  const nextTierIndex = tiers.findIndex(t => t.name === member.tier) + 1;
  const nextTier = nextTierIndex < tiers.length ? tiers[nextTierIndex] : null;

  // Calculate points progress
  const pointsToNextTier = nextTier ? nextTier.minPoints - member.points : 0;
  const currentTierMin = currentTierInfo.minPoints;
  const nextTierMin = nextTier ? nextTier.minPoints : currentTierMin;
  const pointsRange = nextTierMin - currentTierMin;
  const pointsProgress = nextTier
    ? Math.min(100, Math.max(0, ((member.points - currentTierMin) / pointsRange) * 100))
    : 100;

  // Reward Options
  const RewardVouchers = [
    { id: 'voc-100', pointsCost: 100, discountValue: 100000, desc: 'E-Voucher giảm giá đặt phòng trị giá 100.000đ' },
    { id: 'voc-250', pointsCost: 250, discountValue: 250000, desc: 'E-Voucher giảm giá đặt phòng trị giá 250.000đ' },
    { id: 'voc-500', pointsCost: 500, discountValue: 550000, desc: 'E-Voucher Premium trị giá 550.000đ (Đặc quyền 500đ)' },
    { id: 'voc-1000', pointsCost: 1000, discountValue: 1200000, desc: 'Mã nghỉ dưỡng sang thượng trị giá 1.200.000đ' },
  ];

  const handleRedeem = (pointsCost: number, desc: string, discount: number) => {
    if (member.points < pointsCost) return;
    onRedeemPoints(pointsCost, desc, discount);
    setRedeemSuccessMsg(`Đổi ưu đãi thành công! Bạn đã nhận: "${desc}". Voucher này sẽ tự động giảm giá trực tiếp vào hóa đơn của lần đặt phòng tiếp theo.`);
    setTimeout(() => {
      setRedeemSuccessMsg(null);
    }, 6000);
  };

  const getTierCardClass = (tierName: string) => {
    switch (tierName) {
      case 'Diamond':
        return 'bg-[#1A1A1A] border-[#C5A059] text-white shadow-xl';
      case 'Platinum':
        return 'bg-[#2E2E2E] border-slate-400 text-white shadow-lg';
      case 'Gold':
        return 'bg-[#F9F7F4] border-[#C5A059] text-[#1A1A1A] shadow-md';
      case 'Silver':
        return 'bg-[#FDFCFB] border-[#1A1A1A]/30 text-[#1A1A1A]';
      default:
        return 'bg-[#FDFCFB] border-[#1A1A1A]/10 text-[#1A1A1A]';
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-10 animate-in fade-in duration-300 text-[#1A1A1A]">
      
      {/* Introduction Banner & Status */}
      <div className="bg-[#F9F7F4] border border-[#1A1A1A]/10 rounded-none p-8 sm:p-12 relative overflow-hidden flex flex-col lg:flex-row items-center justify-between gap-10 shadow-sm animate-in zoom-in-95 duration-300">
        
        {/* Member Card / Welcome Banner */}
        <div className="w-full lg:max-w-xl space-y-6">
          <div className="space-y-4">
            <span className="text-[10px] text-[#C5A059] font-bold uppercase tracking-[0.2em] block">
              CHƯƠNG TRÌNH KHÁCH HÀNG THÂN THIẾT
            </span>
            <h1 className="text-3xl sm:text-4xl font-serif italic text-[#1A1A1A] leading-tight font-normal">
              Elite Loyalty Program
            </h1>
            <p className="text-sm text-[#1A1A1A]/70 leading-relaxed font-light">
              Tích lũy dặm điểm thưởng, tận hưởng đặc quyền nâng hạng phòng miễn phí, dịch vụ quản gia cao cấp và ưu đãi ẩm thực lãng mạn trọn gói tại mọi cơ sở nghỉ dưỡng của tập đoàn L'Horizon.
            </p>
          </div>

          {!member.isLoggedIn ? (
            <div className="bg-white border border-[#1A1A1A]/15 p-6 rounded-none space-y-4">
              <p className="text-xs text-[#1A1A1A]/75 leading-relaxed">
                ⭐ <strong className="text-[#C5A059]">Đặc quyền hội viên:</strong> Đăng ký miễn phí hôm nay nhận ngay <strong className="text-[#1A1A1A] font-bold">100 AP (quy đổi 100,000 VNĐ)</strong> chào mừng và ưu đãi giảm giá ngay!
              </p>
              <button
                onClick={() => onOpenAuthModal('register')}
                className="w-full py-3 bg-[#1A1A1A] text-white uppercase tracking-widest text-xs font-semibold hover:bg-[#C5A059] transition-all rounded-none outline-none cursor-pointer"
              >
                Đăng ký thành viên
              </button>
            </div>
          ) : (
            <div className="bg-white p-6 rounded-none border border-[#1A1A1A]/10">
              <div className="flex justify-between text-xs text-[#1A1A1A]/70 mb-2">
                <span>Tiến độ thăng hạng kế tiếp:</span>
                {nextTier ? (
                  <span className="text-[#C5A059] font-semibold">Còn thiếu {pointsToNextTier.toLocaleString()} điểm</span>
                ) : (
                  <span className="text-[#C5A059] font-bold font-serif italic">Hạng Đọc Quyền Cao Nhất!</span>
                )}
              </div>
              
              {/* Progress bar */}
              <div className="w-full bg-[#1A1A1A]/10 rounded-none h-1.5">
                <div
                  className="bg-[#1A1A1A] h-1.5 rounded-none transition-all duration-1000"
                  style={{ width: `${pointsProgress}%` }}
                />
              </div>

              <div className="flex justify-between items-center text-[10px] text-[#1A1A1A]/50 mt-2 font-mono">
                <span>{member.tier} ({currentTierMin} AP)</span>
                {nextTier && (
                  <span>{nextTier.name} ({nextTierMin} AP)</span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Membership Metallic Credit Card layout */}
        {member.isLoggedIn ? (
          <div className="w-full max-w-sm">
            <div className={`p-8 rounded-none border aspect-[1.62/1] flex flex-col justify-between shadow-lg relative transition-all duration-300 overflow-hidden ${getTierCardClass(member.tier)}`}>
              
              {/* Card Header */}
              <div className="flex justify-between items-start">
                <div>
                  <span className="block text-[8px] font-mono tracking-[0.25em] opacity-60 uppercase">
                    L'HORIZON BOUTIQUE
                  </span>
                  <span className="block text-md font-serif italic tracking-wide">
                    {member.tier.toUpperCase()} MEMBER
                  </span>
                </div>
                {/* Chip illustration */}
                <div className="w-9 h-6 bg-gradient-to-tr from-amber-200 to-yellow-50 rounded-sm border border-[#1A1A1A]/10 shadow-inner" />
              </div>

              {/* Card Center - Loyalty AP */}
              <div className="my-2">
                <span className="block text-[9px] opacity-60 font-mono tracking-widest uppercase">
                  SAVED BALANCE
                </span>
                <span className="text-3xl font-serif italic tracking-tight">
                  {member.points.toLocaleString()} <span className="text-xs tracking-normal font-sans text-[#C5A059]">AP</span>
                </span>
              </div>

              {/* Card Footer - Holder */}
              <div className="flex justify-between items-end">
                <div>
                  <span className="block text-[8px] opacity-40 leading-none mb-1 font-mono uppercase">
                    CARD OWNER
                  </span>
                  <span className="block text-xs uppercase tracking-widest font-semibold font-sans">
                    {member.fullName}
                  </span>
                </div>
                <div className="text-right">
                  <span className="block text-[8px] opacity-40 leading-none mb-1 font-mono uppercase">
                    SINCE
                  </span>
                  <span className="block text-[11px] font-mono leading-none">
                    2026/06
                  </span>
                </div>
              </div>

            </div>
          </div>
        ) : (
          /* Locked State Preview Card */
          <div className="w-full max-w-sm opacity-80 hover:opacity-100 transition-all duration-300 cursor-pointer" onClick={() => onOpenAuthModal('login')}>
            <div className="p-8 rounded-none border border-dashed border-[#1A1A1A]/30 bg-white text-[#1A1A1A]/70 aspect-[1.62/1] flex flex-col justify-between items-center text-center shadow-sm">
              <div className="p-3 bg-[#F9F7F4] rounded-full border border-[#1A1A1A]/10">
                <Crown className="w-8 h-8 text-[#C5A059]" />
              </div>
              <div>
                <span className="block text-sm font-semibold text-[#1A1A1A] font-serif italic">Nhấp để liên kết thẻ thành viên</span>
                <span className="block text-[11px] text-[#1A1A1A]/60 mt-1">Đồng bộ tự động tiện ích l'Horizon</span>
              </div>
              <div className="text-[9px] text-[#1A1A1A]/40 font-mono uppercase tracking-wider">L'Horizon Security Pass</div>
            </div>
          </div>
        )}
      </div>

      {/* Redeemed success pop message helper */}
      {redeemSuccessMsg && (
        <div className="bg-[#F9F7F4] border border-emerald-500/25 text-emerald-800 p-4 rounded-none text-xs font-serif italic animate-none flex items-center space-x-3 shadow-sm">
          <CheckCircle className="w-5 h-5 flex-shrink-0 text-emerald-600" />
          <span>{redeemSuccessMsg}</span>
        </div>
      )}

      {/* Tab Switch controller */}
      <div className="space-y-6">
        <div className="flex border-b border-[#1A1A1A]/10 pb-px">
          <button
            onClick={() => setActiveTab('benefits')}
            className={`pb-4 text-xs uppercase tracking-widest font-bold transition-all relative px-2 mr-8 cursor-pointer ${
              activeTab === 'benefits' ? 'text-[#1A1A1A]' : 'text-[#1A1A1A]/40 hover:text-[#1A1A1A]'
            }`}
          >
            Hạng Danh Hiệu danh giá
            {activeTab === 'benefits' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1A1A1A]" />
            )}
          </button>
          
          <button
            onClick={() => setActiveTab('rewards')}
            className={`pb-4 text-xs uppercase tracking-widest font-bold transition-all relative px-2 cursor-pointer ${
              activeTab === 'rewards' ? 'text-[#1A1A1A]' : 'text-[#1A1A1A]/40 hover:text-[#1A1A1A]'
            }`}
          >
            Quy đổi giải thưởng AP
            <span className="ml-2 px-2 py-0.5 text-[9px] uppercase bg-[#C5A059]/10 text-[#C5A059] border border-[#C5A059]/30 rounded-none text-serif italic">Đặc biệt</span>
            {activeTab === 'rewards' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1A1A1A]" />
            )}
          </button>
        </div>

        {/* Tab 1 Content - Benefits */}
        {activeTab === 'benefits' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {tiers.map((tier) => {
              const isActive = member.isLoggedIn && member.tier === tier.name;
              return (
                <div
                  key={tier.name}
                  className={`p-6 rounded-none border transition-all relative flex flex-col justify-between h-full ${
                    isActive
                      ? 'bg-[#F9F7F4] border-[#C5A059] shadow-md'
                      : 'bg-white border-[#1A1A1A]/10 text-[#1A1A1A]/80'
                  }`}
                >
                  {/* Active Indicator Ring */}
                  {isActive && (
                    <div className="absolute -top-2 left-1/2 -translate-x-1/2 bg-[#C5A059] text-white font-bold text-[8px] uppercase tracking-wider px-3 py-1 rounded-none shadow-sm leading-none">
                      Hạng Hiện Tại
                    </div>
                  )}

                  <div className="space-y-5">
                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-[#1A1A1A]/5 pb-2">
                      <span className="text-[10px] font-mono tracking-widest text-[#1A1A1A]/55">
                        YÊU CẦU: {tier.minPoints} AP
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h3 className="text-xl font-serif italic text-[#1A1A1A] flex items-center gap-1.5 font-normal">
                        <span>{tier.name}</span>
                        {tier.name === 'Diamond' && <Crown className="w-4 h-4 text-[#C5A059]" />}
                      </h3>
                      <span className="block text-xs font-bold text-[#C5A059] uppercase tracking-wider">
                        Được Giảm {tier.discountRate * 100}% Giá phòng
                      </span>
                    </div>

                    <p className="text-[11px] text-[#1A1A1A]/70 leading-relaxed font-light">
                      {tier.exclusiveDeal}
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-[#1A1A1A]/10 text-[9px] text-[#1A1A1A]/40 font-mono tracking-wider uppercase">
                    L'Horizon Privilege
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Tab 2 Content - Rewards */}
        {activeTab === 'rewards' && (
          <div className="space-y-8">
            
            {/* Vouchers list */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {RewardVouchers.map((voucher) => {
                const canAfford = member.isLoggedIn && member.points >= voucher.pointsCost;
                return (
                  <div
                    key={voucher.id}
                    className={`p-6 rounded-none border flex items-center justify-between gap-6 transition-all ${
                      canAfford
                        ? 'bg-[#F9F7F4] border-[#1A1A1A]/15 hover:border-[#C5A059]'
                        : 'bg-white border-[#1A1A1A]/5 opacity-65'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center space-x-2.5">
                        <span className="p-1.5 bg-[#C5A059]/10 border border-[#C5A059]/20 text-[#C5A059]">
                          <Gift className="w-3.5 h-3.5" />
                        </span>
                        <span className="text-xs font-mono font-bold text-[#C5A059]">
                          {voucher.pointsCost} AP
                        </span>
                      </div>
                      
                      <h4 className="text-sm font-serif italic text-[#1A1A1A]">
                        {voucher.desc}
                      </h4>
                      <p className="text-[11px] text-[#1A1A1A]/60 leading-relaxed">
                        Tự động chiết khấu trực tiếp lúc tính tiền đặt nghỉ dưỡng.
                      </p>
                    </div>

                    <button
                      disabled={!canAfford}
                      onClick={() => handleRedeem(voucher.pointsCost, voucher.desc, voucher.discountValue)}
                      className={`px-5 py-2.5 text-xs uppercase tracking-widest font-semibold rounded-none transition-all duration-300 flex-shrink-0 cursor-pointer ${
                        canAfford
                          ? 'bg-[#1A1A1A] text-white hover:bg-[#C5A059]'
                          : 'bg-[#1A1A1A]/5 text-[#1A1A1A]/30 cursor-not-allowed'
                      }`}
                    >
                      Đổi Ngay
                    </button>
                  </div>
                );
              })}
            </div>

            {/* List of active redeemed vouchers by the active member */}
            {member.isLoggedIn && (
              <div className="bg-[#F9F7F4] border border-[#1A1A1A]/10 p-8 rounded-none space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-widest text-[#1A1A1A]/70 flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-[#C5A059]" />
                  <span>Kho Ưu Đãi Của Bạn ({activeRedeemedVouchers.length})</span>
                </h3>
                
                {activeRedeemedVouchers.length > 0 ? (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {activeRedeemedVouchers.map((v) => (
                      <span
                        key={v.id}
                        className="text-[11px] bg-[#1A1A1A] border border-transparent text-white px-4 py-2 rounded-none font-medium flex items-center space-x-1 shadow-sm"
                      >
                        <Gift className="w-3.5 h-3.5 mr-1 text-[#C5A059]" />
                        <span>-{v.discount.toLocaleString()} VNĐ (Voucher sẵn có)</span>
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#1A1A1A]/50 italic font-serif">
                    Bạn chưa đổi voucher nào. Nhận ngay AP khi đặt phòng nghỉ dưỡng để đổi ưu đãi sang xịn mịn!
                  </p>
                )}
              </div>
            )}
            
          </div>
        )}
      </div>

    </div>
  );
}

import React from 'react';
import { Room, Member } from '../types';
import { ALL_AMENITIES, LOYALTY_TIERS } from '../data';
import { Star, Eye, Users, BedDouble, Square, ShieldCheck, Heart, Coffee } from 'lucide-react';

interface RoomCardProps {
  key?: string;
  room: Room;
  member: Member;
  onBookClick: (room: Room) => void;
}

export default function RoomCard({ room, member, onBookClick }: RoomCardProps) {
  // Find current loyalty tier details
  const activeTier = LOYALTY_TIERS.find(t => t.name === member.tier) || LOYALTY_TIERS[0];
  const discountRate = member.isLoggedIn ? activeTier.discountRate : 0;
  const discountedPrice = room.price * (1 - discountRate);

  // Map amenity ids to actual objects
  const roomAmenities = ALL_AMENITIES.filter(a => room.amenities.includes(a.id));

  return (
    <div className="bg-white border border-[#1A1A1A]/10 rounded-none overflow-hidden hover:shadow-xl transition-all duration-500 flex flex-col h-full group">
      
      {/* Thumbnail Section */}
      <div className="relative aspect-[4/3] overflow-hidden bg-[#EAEAEA]">
        <img
          src={room.image}
          alt={room.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
          referrerPolicy="no-referrer"
        />
        
        {/* Subtle shadow overlay */}
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/50 to-transparent" />
        
        {/* Rating tag matching editorial aesthetic */}
        <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md border border-[#1A1A1A]/10 px-3 py-1 rounded-none flex items-center space-x-1 shadow-sm">
          <Star className="w-3 h-3 text-[#C5A059] fill-[#C5A059]" />
          <span className="text-xs font-semibold text-[#1A1A1A] font-mono">{room.rating.toFixed(1)}</span>
          <span className="text-[10px] text-[#1A1A1A]/60 font-medium">({room.reviewsCount})</span>
        </div>

        {/* Member-saving badge */}
        {member.isLoggedIn && discountRate > 0 ? (
          <div className="absolute top-4 right-4 bg-[#C5A059] text-white text-[9px] font-bold px-3 py-1 rounded-none uppercase tracking-wider flex items-center space-x-1 shadow-sm">
            <ShieldCheck className="w-2.5 h-2.5" />
            <span>Ưu đãi {member.tier} (-{discountRate * 100}%)</span>
          </div>
        ) : (
          <div className="absolute top-4 right-4 bg-[#1A1A1A] text-white text-[9px] font-bold px-3 py-1 rounded-none uppercase tracking-widest shadow-sm">
            <span>Aurora Club Rate</span>
          </div>
        )}

        {/* Floating Room Type tag */}
        <div className="absolute bottom-3 left-4">
          <span className="text-[10px] uppercase tracking-wider bg-[#1A1A1A] text-white font-medium px-2.5 py-1 rounded-none border border-transparent">
            {room.type}
          </span>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-6 flex-grow flex flex-col justify-between space-y-5">
        <div className="space-y-3">
          {/* Room Name - Elegant Serif */}
          <h3 className="text-lg font-serif italic text-[#1A1A1A] group-hover:text-[#C5A059] transition-colors">
            {room.name}
          </h3>

          {/* Description */}
          <p className="text-xs text-[#1A1A1A]/65 leading-relaxed font-sans line-clamp-2">
            {room.description}
          </p>
        </div>

        {/* Specs parameters (Beds, Space m2, Guests) */}
        <div className="grid grid-cols-3 gap-1.5 py-3.5 border-y border-[#1A1A1A]/10 text-[#1A1A1A]/70 text-xs">
          <div className="flex items-center space-x-1.5">
            <BedDouble className="w-3.5 h-3.5 text-[#1A1A1A]/40" />
            <span className="truncate text-[11px] font-medium" title={room.beds}>{room.beds.split(' ')[2] || 'Đôi'} {room.beds.split(' ')[3] || ''}</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <Users className="w-3.5 h-3.5 text-[#1A1A1A]/40" />
            <span className="text-[11px] font-medium">Tối đa {room.capacity} khách</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <Square className="w-3.5 h-3.5 text-[#1A1A1A]/40" />
            <span className="text-[11px] font-mono">{room.size} m²</span>
          </div>
        </div>

        {/* Top amenities highlights */}
        <div className="space-y-2">
          <span className="block text-[9px] text-[#1A1A1A]/40 uppercase tracking-widest font-bold">Tiện nghi bao gồm:</span>
          <div className="flex flex-wrap gap-1">
            {roomAmenities.slice(0, 4).map(amenity => (
              <span
                key={amenity.id}
                className="text-[10px] bg-[#F9F7F4] border border-[#1A1A1A]/5 text-[#1A1A1A]/70 px-2 py-0.5 rounded-none font-medium"
              >
                {amenity.name}
              </span>
            ))}
            {roomAmenities.length > 4 && (
              <span className="text-[10px] bg-[#1A1A1A] text-white px-2 py-0.5 rounded-none font-mono">
                +{roomAmenities.length - 4}
              </span>
            )}
          </div>
        </div>

        {/* Pricing & Booking action with full layout button */}
        <div className="pt-4 border-t border-[#1A1A1A]/10 space-y-3">
          <div className="flex justify-between items-end">
            <div>
              <span className="block text-[9px] text-[#1A1A1A]/40 uppercase tracking-widest leading-none mb-1.5">
                {member.isLoggedIn ? 'Giá cho hội viên:' : 'Giá công khai/Đêm:'}
              </span>
              <div className="flex items-end space-x-2">
                {/* Crossed price if member is logged in */}
                {member.isLoggedIn && discountRate > 0 && (
                  <span className="text-xs text-[#1A1A1A]/40 line-through font-mono mb-1">
                    {room.price.toLocaleString()}đ
                  </span>
                )}
                <span className="text-xl font-serif italic tracking-tight text-[#1A1A1A]">
                  {discountedPrice.toLocaleString()}đ
                </span>
                <span className="text-[10px] uppercase text-[#1A1A1A]/60 font-medium pb-1">/đêm</span>
              </div>
            </div>
            
            {!member.isLoggedIn && (
              <span className="block text-[10px] text-[#C5A059] italic font-serif leading-none pr-1">
                Tiết kiệm tới 20%
              </span>
            )}
          </div>

          <button
            onClick={() => onBookClick(room)}
            className="w-full py-3 bg-[#1A1A1A] text-white text-xs uppercase tracking-widest hover:bg-[#C5A059] hover:text-white transition-all duration-300 outline-none rounded-none cursor-pointer font-semibold block text-center"
          >
            Đặt phòng
          </button>
        </div>

      </div>

    </div>
  );
}

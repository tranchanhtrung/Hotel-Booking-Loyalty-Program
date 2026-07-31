import { Booking } from './types';

/**
 * Returns today's date formatted as YYYY-MM-DD in local time
 */
export function getTodayDateString(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export type EffectiveBookingStatus = 'Upcoming' | 'Completed' | 'Cancelled' | 'No show';

/**
 * Compares checkIn and checkOut dates with current date (today) to classify booking:
 * - 'Cancelled': Booking was explicitly cancelled
 * - 'Completed': Booking was explicitly completed / checked out
 * - 'No show': Booking explicitly marked No show OR check-in/check-out date has passed without checkout
 * - 'Upcoming': Check-in date is today or in the future and active
 */
export function getBookingStatus(
  booking: Booking,
  todayStr: string = getTodayDateString()
): EffectiveBookingStatus {
  if (booking.status === 'Cancelled') {
    return 'Cancelled';
  }

  if (booking.status === 'Completed') {
    return 'Completed';
  }

  if (booking.status === 'No show') {
    return 'No show';
  }

  const checkIn = booking.checkIn;
  const checkOut = booking.checkOut;

  // If check-out or check-in date is in the past without being marked 'Completed' -> No show
  if (todayStr > checkOut || todayStr > checkIn) {
    return 'No show';
  }

  return 'Upcoming';
}

/**
 * Returns badge label, classes and color for a given status
 */
export function getStatusBadgeInfo(status: EffectiveBookingStatus) {
  switch (status) {
    case 'Upcoming':
      return {
        label: 'Chưa diễn ra',
        badgeClass: 'bg-amber-100/80 text-amber-900 border-amber-300/80',
        dotClass: 'bg-amber-500'
      };
    case 'Completed':
      return {
        label: 'Đã check out',
        badgeClass: 'bg-emerald-100/80 text-emerald-900 border-emerald-300/80',
        dotClass: 'bg-emerald-600'
      };
    case 'No show':
      return {
        label: 'No show',
        badgeClass: 'bg-purple-100/80 text-purple-900 border-purple-300/80',
        dotClass: 'bg-purple-600'
      };
    case 'Cancelled':
      return {
        label: 'Đã hủy',
        badgeClass: 'bg-rose-100/80 text-rose-900 border-rose-300/80',
        dotClass: 'bg-rose-600'
      };
  }
}

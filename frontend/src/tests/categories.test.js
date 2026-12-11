import { CATEGORIES, getCategoryMeta } from '../utils/categories';
import { formatEventDate, formatPriceLabel, getCity, groupEventsByCity } from '../utils/format';

describe('category metadata', () => {
  it('provides an emoji, colour and image for every known category', () => {
    CATEGORIES.forEach((name) => {
      const meta = getCategoryMeta(name);
      expect(meta.name).toBe(name);
      expect(meta.emoji).toBeTruthy();
      expect(meta.color).toMatch(/^#/);
      expect(meta.tint).toMatch(/^#/);
      expect(meta.image).toMatch(/^https:\/\//);
    });
  });

  it('falls back to a generic style for unknown categories', () => {
    const meta = getCategoryMeta('Karaoke');
    expect(meta.name).toBe('Karaoke');
    expect(meta.emoji).toBe('🎟️');
    expect(meta.image).toBeNull();
  });
});

describe('event display helpers', () => {
  it('formats a short, friendly event date', () => {
    expect(formatEventDate(new Date(2027, 0, 8, 10, 0).toISOString())).toBe('Fri, 08 Jan • 10:00 AM');
    expect(formatEventDate(new Date(2026, 11, 19, 16, 30).toISOString())).toBe('Sat, 19 Dec • 04:30 PM');
    expect(formatEventDate(new Date(2026, 11, 19, 0, 5).toISOString())).toBe('Sat, 19 Dec • 12:05 AM');
  });

  it('labels free events', () => {
    expect(formatPriceLabel(0)).toBe('Free');
    expect(formatPriceLabel(1500)).toBe('₹1,500');
  });

  it('extracts the city from a venue', () => {
    expect(getCity('NSCI Dome, Mumbai')).toBe('Mumbai');
    expect(getCity('Phoenix Marketcity, Viman Nagar, Pune ')).toBe('Pune');
    expect(getCity('City Arena')).toBe('City Arena');
  });

  it('groups events by city, busiest first', () => {
    const events = [
      { venue: 'A, Pune' },
      { venue: 'B, Mumbai' },
      { venue: 'C, Mumbai' },
      { venue: 'D, Ahmedabad' },
    ];
    expect(groupEventsByCity(events)).toEqual([
      { city: 'Mumbai', count: 2 },
      { city: 'Ahmedabad', count: 1 },
      { city: 'Pune', count: 1 },
    ]);
    expect(groupEventsByCity(null)).toEqual([]);
  });
});

import type { CityEntry } from '../types';

export const CITIES_DATASET: CityEntry[] = [
  // Major Indian Cities
  { name: 'New Delhi', state: 'Delhi', country: 'India', lat: 28.6139, lng: 77.2090, timezone: 'Asia/Kolkata' },
  { name: 'Mumbai', state: 'Maharashtra', country: 'India', lat: 19.0760, lng: 72.8777, timezone: 'Asia/Kolkata' },
  { name: 'Bengaluru', state: 'Karnataka', country: 'India', lat: 12.9716, lng: 77.5946, timezone: 'Asia/Kolkata' },
  { name: 'Hyderabad', state: 'Telangana', country: 'India', lat: 17.3850, lng: 78.4867, timezone: 'Asia/Kolkata' },
  { name: 'Chennai', state: 'Tamil Nadu', country: 'India', lat: 13.0827, lng: 80.2707, timezone: 'Asia/Kolkata' },
  { name: 'Kolkata', state: 'West Bengal', country: 'India', lat: 22.5726, lng: 88.3639, timezone: 'Asia/Kolkata' },
  { name: 'Pune', state: 'Maharashtra', country: 'India', lat: 18.5204, lng: 73.8567, timezone: 'Asia/Kolkata' },
  { name: 'Ahmedabad', state: 'Gujarat', country: 'India', lat: 23.0225, lng: 72.5714, timezone: 'Asia/Kolkata' },
  { name: 'Jaipur', state: 'Rajasthan', country: 'India', lat: 26.9124, lng: 75.7873, timezone: 'Asia/Kolkata' },
  { name: 'Lucknow', state: 'Uttar Pradesh', country: 'India', lat: 26.8467, lng: 80.9462, timezone: 'Asia/Kolkata' },
  { name: 'Varanasi', state: 'Uttar Pradesh', country: 'India', lat: 25.3176, lng: 82.9739, timezone: 'Asia/Kolkata' },
  { name: 'Ujjain', state: 'Madhya Pradesh', country: 'India', lat: 23.1765, lng: 75.7885, timezone: 'Asia/Kolkata' },
  { name: 'Indore', state: 'Madhya Pradesh', country: 'India', lat: 22.7196, lng: 75.8577, timezone: 'Asia/Kolkata' },
  { name: 'Bhopal', state: 'Madhya Pradesh', country: 'India', lat: 23.2599, lng: 77.4126, timezone: 'Asia/Kolkata' },
  { name: 'Surat', state: 'Gujarat', country: 'India', lat: 21.1702, lng: 72.8311, timezone: 'Asia/Kolkata' },
  { name: 'Vadodara', state: 'Gujarat', country: 'India', lat: 22.3072, lng: 73.1812, timezone: 'Asia/Kolkata' },
  { name: 'Nagpur', state: 'Maharashtra', country: 'India', lat: 21.1458, lng: 79.0882, timezone: 'Asia/Kolkata' },
  { name: 'Kanpur', state: 'Uttar Pradesh', country: 'India', lat: 26.4499, lng: 80.3319, timezone: 'Asia/Kolkata' },
  { name: 'Prayagraj', state: 'Uttar Pradesh', country: 'India', lat: 25.4358, lng: 81.8463, timezone: 'Asia/Kolkata' },
  { name: 'Agra', state: 'Uttar Pradesh', country: 'India', lat: 27.1767, lng: 78.0081, timezone: 'Asia/Kolkata' },
  { name: 'Noida', state: 'Uttar Pradesh', country: 'India', lat: 28.5355, lng: 77.3910, timezone: 'Asia/Kolkata' },
  { name: 'Gurugram', state: 'Haryana', country: 'India', lat: 28.4595, lng: 77.0266, timezone: 'Asia/Kolkata' },
  { name: 'Chandigarh', state: 'Chandigarh', country: 'India', lat: 30.7333, lng: 76.7794, timezone: 'Asia/Kolkata' },
  { name: 'Amritsar', state: 'Punjab', country: 'India', lat: 31.6340, lng: 74.8723, timezone: 'Asia/Kolkata' },
  { name: 'Ludhiana', state: 'Punjab', country: 'India', lat: 30.9010, lng: 75.8573, timezone: 'Asia/Kolkata' },
  { name: 'Dehradun', state: 'Uttarakhand', country: 'India', lat: 30.3165, lng: 78.0322, timezone: 'Asia/Kolkata' },
  { name: 'Haridwar', state: 'Uttarakhand', country: 'India', lat: 29.9457, lng: 78.1642, timezone: 'Asia/Kolkata' },
  { name: 'Rishikesh', state: 'Uttarakhand', country: 'India', lat: 30.0869, lng: 78.2676, timezone: 'Asia/Kolkata' },
  { name: 'Shimla', state: 'Himachal Pradesh', country: 'India', lat: 31.1048, lng: 77.1734, timezone: 'Asia/Kolkata' },
  { name: 'Patna', state: 'Bihar', country: 'India', lat: 25.5941, lng: 85.1376, timezone: 'Asia/Kolkata' },
  { name: 'Ranchi', state: 'Jharkhand', country: 'India', lat: 23.3441, lng: 85.3096, timezone: 'Asia/Kolkata' },
  { name: 'Bhubaneswar', state: 'Odisha', country: 'India', lat: 20.2961, lng: 85.8245, timezone: 'Asia/Kolkata' },
  { name: 'Puri', state: 'Odisha', country: 'India', lat: 19.8135, lng: 85.8312, timezone: 'Asia/Kolkata' },
  { name: 'Guwahati', state: 'Assam', country: 'India', lat: 26.1445, lng: 91.7362, timezone: 'Asia/Kolkata' },
  { name: 'Jodhpur', state: 'Rajasthan', country: 'India', lat: 26.2389, lng: 73.0243, timezone: 'Asia/Kolkata' },
  { name: 'Udaipur', state: 'Rajasthan', country: 'India', lat: 24.5854, lng: 73.7125, timezone: 'Asia/Kolkata' },
  { name: 'Kota', state: 'Rajasthan', country: 'India', lat: 25.2138, lng: 75.8648, timezone: 'Asia/Kolkata' },
  { name: 'Kochi', state: 'Kerala', country: 'India', lat: 9.9312, lng: 76.2673, timezone: 'Asia/Kolkata' },
  { name: 'Thiruvananthapuram', state: 'Kerala', country: 'India', lat: 8.5241, lng: 76.9366, timezone: 'Asia/Kolkata' },
  { name: 'Kozhikode', state: 'Kerala', country: 'India', lat: 11.2588, lng: 75.7804, timezone: 'Asia/Kolkata' },
  { name: 'Coimbatore', state: 'Tamil Nadu', country: 'India', lat: 11.0168, lng: 76.9558, timezone: 'Asia/Kolkata' },
  { name: 'Madurai', state: 'Tamil Nadu', country: 'India', lat: 9.9252, lng: 78.1198, timezone: 'Asia/Kolkata' },
  { name: 'Tirupati', state: 'Andhra Pradesh', country: 'India', lat: 13.6288, lng: 79.4192, timezone: 'Asia/Kolkata' },
  { name: 'Visakhapatnam', state: 'Andhra Pradesh', country: 'India', lat: 17.6868, lng: 83.2185, timezone: 'Asia/Kolkata' },
  { name: 'Mysuru', state: 'Karnataka', country: 'India', lat: 12.2958, lng: 76.6394, timezone: 'Asia/Kolkata' },
  { name: 'Mangaluru', state: 'Karnataka', country: 'India', lat: 12.9141, lng: 74.8560, timezone: 'Asia/Kolkata' },
  { name: 'Panaji', state: 'Goa', country: 'India', lat: 15.4909, lng: 73.8278, timezone: 'Asia/Kolkata' },
  { name: 'Nashik', state: 'Maharashtra', country: 'India', lat: 19.9975, lng: 73.7898, timezone: 'Asia/Kolkata' },
  { name: 'Raipur', state: 'Chhattisgarh', country: 'India', lat: 21.2514, lng: 81.6296, timezone: 'Asia/Kolkata' },
  { name: 'Srinagar', state: 'Jammu & Kashmir', country: 'India', lat: 34.0837, lng: 74.7973, timezone: 'Asia/Kolkata' },
  { name: 'Jammu', state: 'Jammu & Kashmir', country: 'India', lat: 32.7266, lng: 74.8570, timezone: 'Asia/Kolkata' },
  { name: 'Ayodhya', state: 'Uttar Pradesh', country: 'India', lat: 26.7922, lng: 82.1998, timezone: 'Asia/Kolkata' },
  { name: 'Mathura', state: 'Uttar Pradesh', country: 'India', lat: 27.4924, lng: 77.6737, timezone: 'Asia/Kolkata' },
  { name: 'Vrindavan', state: 'Uttar Pradesh', country: 'India', lat: 27.5806, lng: 77.7006, timezone: 'Asia/Kolkata' },

  // Major Global Cities
  { name: 'London', state: 'England', country: 'United Kingdom', lat: 51.5072, lng: -0.1276, timezone: 'Europe/London' },
  { name: 'New York', state: 'New York', country: 'United States', lat: 40.7128, lng: -74.0060, timezone: 'America/New_York' },
  { name: 'San Francisco', state: 'California', country: 'United States', lat: 37.7749, lng: -122.4194, timezone: 'America/Los_Angeles' },
  { name: 'Los Angeles', state: 'California', country: 'United States', lat: 34.0522, lng: -118.2437, timezone: 'America/Los_Angeles' },
  { name: 'Chicago', state: 'Illinois', country: 'United States', lat: 41.8781, lng: -87.6298, timezone: 'America/Chicago' },
  { name: 'Houston', state: 'Texas', country: 'United States', lat: 29.7604, lng: -95.3698, timezone: 'America/Chicago' },
  { name: 'Dallas', state: 'Texas', country: 'United States', lat: 32.7767, lng: -96.7970, timezone: 'America/Chicago' },
  { name: 'Seattle', state: 'Washington', country: 'United States', lat: 47.6062, lng: -122.3321, timezone: 'America/Los_Angeles' },
  { name: 'Boston', state: 'Massachusetts', country: 'United States', lat: 42.3601, lng: -71.0589, timezone: 'America/New_York' },
  { name: 'Atlanta', state: 'Georgia', country: 'United States', lat: 33.7490, lng: -84.3880, timezone: 'America/New_York' },
  { name: 'Toronto', state: 'Ontario', country: 'Canada', lat: 43.6532, lng: -79.3832, timezone: 'America/Toronto' },
  { name: 'Vancouver', state: 'British Columbia', country: 'Canada', lat: 49.2827, lng: -123.1207, timezone: 'America/Vancouver' },
  { name: 'Dubai', state: 'Dubai', country: 'United Arab Emirates', lat: 25.2048, lng: 55.2708, timezone: 'Asia/Dubai' },
  { name: 'Singapore', state: 'Singapore', country: 'Singapore', lat: 1.3521, lng: 103.8198, timezone: 'Asia/Singapore' },
  { name: 'Sydney', state: 'NSW', country: 'Australia', lat: -33.8688, lng: 151.2093, timezone: 'Australia/Sydney' },
  { name: 'Melbourne', state: 'Victoria', country: 'Australia', lat: -37.8136, lng: 144.9631, timezone: 'Australia/Melbourne' },
  { name: 'Kathmandu', state: 'Bagmati', country: 'Nepal', lat: 27.7172, lng: 85.3240, timezone: 'Asia/Kathmandu' },
  { name: 'Colombo', state: 'Western', country: 'Sri Lanka', lat: 6.9271, lng: 79.8612, timezone: 'Asia/Colombo' },
  { name: 'Berlin', state: 'Berlin', country: 'Germany', lat: 52.5200, lng: 13.4050, timezone: 'Europe/Berlin' },
  { name: 'Paris', state: 'Île-de-France', country: 'France', lat: 48.8566, lng: 2.3522, timezone: 'Europe/Paris' },
  { name: 'Tokyo', state: 'Tokyo', country: 'Japan', lat: 35.6762, lng: 139.6503, timezone: 'Asia/Tokyo' },
  { name: 'Auckland', state: 'Auckland', country: 'New Zealand', lat: -36.8485, lng: 174.7633, timezone: 'Pacific/Auckland' },
];

export function searchBundledCities(query: string, limit = 8): CityEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    return CITIES_DATASET.slice(0, limit);
  }
  return CITIES_DATASET.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.state.toLowerCase().includes(q) ||
      c.country.toLowerCase().includes(q),
  )
    .sort((a, b) => {
      const aStarts = a.name.toLowerCase().startsWith(q) ? 0 : 1;
      const bStarts = b.name.toLowerCase().startsWith(q) ? 0 : 1;
      return aStarts - bStarts || a.name.localeCompare(b.name);
    })
    .slice(0, limit);
}

/**
 * Rough IANA timezone heuristic from longitude when Nominatim doesn't return one.
 */
export function inferTimezoneFromCoords(lat: number, lng: number, country?: string, state?: string): string {
  const c = (country ?? '').toLowerCase();
  if (c.includes('india')) return 'Asia/Kolkata';
  if (c.includes('nepal')) return 'Asia/Kathmandu';
  if (c.includes('sri lanka')) return 'Asia/Colombo';
  if (c.includes('singapore')) return 'Asia/Singapore';
  if (c.includes('united arab emirates') || c.includes('uae')) return 'Asia/Dubai';
  if (c.includes('united kingdom') || c === 'uk') return 'Europe/London';
  if (c.includes('australia')) return lng > 140 ? 'Australia/Sydney' : 'Australia/Perth';
  if (c.includes('japan')) return 'Asia/Tokyo';
  if (c.includes('new zealand')) return 'Pacific/Auckland';
  if (c.includes('mexico') || c.includes('méxico')) {
    const region = (state ?? '').toLowerCase();
    if (region.includes('baja california')) return 'America/Tijuana';
    if (region.includes('baja california sur')) return 'America/Mazatlan';
    if (region.includes('sonora')) return 'America/Hermosillo';
    if (region.includes('sinaloa')) return 'America/Mazatlan';
    if (region.includes('nayarit')) return 'America/Mazatlan';
    if (region.includes('quintana roo')) return 'America/Cancun';
    if (region.includes('chihuahua')) return 'America/Chihuahua';
    if (region.includes('nuevo leon') || region.includes('nuevo león')) return 'America/Monterrey';
    return 'America/Mexico_City';
  }

  const offsetHours = Math.round(lng / 15);
  if (offsetHours === 0) return 'UTC';
  // Etc/GMT signs are inverted per IANA standard
  const sign = offsetHours > 0 ? '-' : '+';
  return `Etc/GMT${sign}${Math.abs(offsetHours)}`;
}

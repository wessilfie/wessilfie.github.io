// The bounds are the original stamp hit areas from the Will@30 artwork.
// All coordinates refer to the donor's 1080 × 220 design canvas.
export const passportDestinations = [
  { id: "accra", city: "Accra", label: "Accra", zone: "Africa/Accra", bounds: [55, 40, 85, 44] },
  { id: "new-york", city: "New York", label: "New York", zone: "America/New_York", bounds: [146, 30, 103, 50] },
  { id: "haneda", city: "Tokyo", label: "Tokyo · Haneda", zone: "Asia/Tokyo", bounds: [253, 43, 87, 58] },
  { id: "cape-town", city: "Cape Town", label: "Cape Town", zone: "Africa/Johannesburg", bounds: [347, 49, 91, 65] },
  { id: "paris", city: "Paris", label: "Paris", zone: "Europe/Paris", bounds: [443, 67, 77, 55] },
  { id: "heathrow", city: "London", label: "London · Heathrow", zone: "Europe/London", bounds: [533, 82, 75, 44] },
  { id: "dubai", city: "Dubai", label: "Dubai", zone: "Asia/Dubai", bounds: [337, 126, 92, 51] },
  { id: "mexico-city", city: "Mexico City", label: "Mexico City", zone: "America/Mexico_City", bounds: [630, 139, 83, 47] },
  { id: "johannesburg", city: "Johannesburg", label: "Johannesburg", zone: "Africa/Johannesburg", bounds: [716, 116, 96, 49] },
  { id: "panama-city", city: "Panama City", label: "Panama City", zone: "America/Panama", bounds: [810, 145, 76, 49] },
  { id: "seoul", city: "Seoul", label: "Seoul", zone: "Asia/Seoul", bounds: [895, 113, 66, 45] },
  { id: "milan", city: "Milan", label: "Milan", zone: "Europe/Rome", bounds: [927, 70, 58, 43] },
  { id: "kolkata", city: "Kolkata", label: "Kolkata", zone: "Asia/Kolkata", bounds: [962, 19, 65, 47] },
] as const;

export type PassportDestination = typeof passportDestinations[number];
export const defaultPassportDestination = passportDestinations[1];
export const findPassportDestination = (id: string | null) => passportDestinations.find(destination => destination.id === id);
export function formatPassportTime(destination: PassportDestination, date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: destination.zone, hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).format(date);
}

export const STYLES = ["Golf safaris", "Sports and wellness", "Filming and photography", "Culture and heritage", "Agritourism", "Missionary travel", "Beach holidays", "Cruise holidays"];
export const STYLE_ICON: Record<string, string> = {
  "Golf safaris": "flag", "Sports and wellness": "leaf", "Filming and photography": "camera", "Culture and heritage": "landmark",
  Agritourism: "sprout", "Missionary travel": "hand", "Beach holidays": "palm", "Cruise holidays": "ship", "Travel management": "briefcase",
};
export const LIKES: Record<string, string> = { Golf: "flag", Wildlife: "paw", Beach: "waves", Culture: "landmark", Mountains: "mountain", Food: "utensils" };
export const WAYS: Record<string, [photo: string, text: string]> = {
  "Golf safaris": ["golf_cart", "World-class courses set against dramatic landscapes, at home and abroad."],
  "Sports and wellness": ["beach_yoga", "Yoga by the sea, highland hikes and tennis weeks. Trips that restore your balance and your backhand."],
  "Filming and photography": ["za_sunset", "Visual journeys built around the light, from the Cape coast to the savannah."],
  "Culture and heritage": ["ma_medersa", "Living history in Marrakech, Kandy, Lamu and beyond, shared by the people it belongs to."],
  Agritourism: ["vn_rice", "Tea estates, rice terraces and herb gardens. Eat what you helped to pick."],
  "Missionary travel": ["rw_fields", "Faith-based outreach with the logistics handled with care, so that you can focus on people."],
  "Beach holidays": ["mu_morne", "Barefoot luxury in Mauritius, Mani coves and along Kenya’s own fine shores."],
  "Cruise holidays": ["cruise", "Pool, spa, shops on board, and a new port in the morning."],
  "Travel management": ["plane_wing", "Flights, visas, transfers and hotels, for families and companies."],
};
export const SERVICES: [title: string, text: string, icon: string][] = [
  ["Passports and visas", "We tell you what your passport needs, check the forms, and write the itinerary letters that embassies like to see.", "passport"],
  ["Flights", "Economy, business or chartered. Seventeen years of airline know-how goes into every routing, seat and golf bag.", "plane"],
  ["Transfers", "Private airport pickups, transfers between cities and scheduled local transport, with trusted drivers and good vehicles.", "car"],
  ["Hotels", "From boutique lodges to luxury resorts, matched to your style and to the reason you are travelling.", "hotel"],
];
export const REACTIONS: [key: string, label: string, icon: string][] = [
  ["love", "Loved it", "heart"], ["tip", "Useful", "bulb"], ["pack", "Packing already", "briefcase"], ["golf", "Tee me up", "flag"],
];
export const CODES: [string, string][] = [["+254", "Kenya"], ["+255", "Tanzania"], ["+256", "Uganda"], ["+250", "Rwanda"], ["+27", "South Africa"], ["+234", "Nigeria"], ["+251", "Ethiopia"], ["+44", "United Kingdom"], ["+1", "USA, Canada"], ["+971", "UAE"], ["+91", "India"], ["+49", "Germany"], ["+33", "France"], ["+31", "Netherlands"], ["+61", "Australia"], ["+86", "China"]];

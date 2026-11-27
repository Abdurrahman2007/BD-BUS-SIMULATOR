export const GAME_VERSION = 'v0.1.0-web3d-stage1';

export const BUSES = [
  {
    id: 'bus_dhaka_local',
    name: 'Dhaka Metro Local',
    manufacturer: 'Bengal Transit',
    category: 'Local Bus',
    hasAC: false,
    isDoubleDecker: false,
    priceBDT: 0,
    topSpeedKmh: 90,
    horsepower: 210,
    fuelCapacityLiters: 260,
    seats: 48,
    handling: 7.4,
    braking: 7.2,
    length: 10.6,
    height: 3.15,
    defaultBodyColor: '#0e7a52',
    defaultAccentColor: '#f5b81d',
    routeSign: 'GABTOLI - FARMGATE - MOTIJHEEL',
    plate: 'DHAKA METRO-BA 11-4092',
    description: 'Agile urban commuter bus engineered for dense Dhaka intersections and frequent terminal stops.'
  },
  {
    id: 'bus_sylhet_nonac',
    name: 'Sylhet Hill Runner',
    manufacturer: 'Surma Coachworks',
    category: 'Non-AC Highway',
    hasAC: false,
    isDoubleDecker: false,
    priceBDT: 28000,
    topSpeedKmh: 108,
    horsepower: 270,
    fuelCapacityLiters: 320,
    seats: 44,
    handling: 7.9,
    braking: 8.0,
    length: 11.4,
    height: 3.25,
    defaultBodyColor: '#b92027',
    defaultAccentColor: '#f8fafc',
    routeSign: 'DHAKA - SYLHET - JAFLONG',
    plate: 'SYLHET METRO-BA 14-2218',
    description: 'High-torque Non-AC regional coach tuned for tea-garden climbs and heavy monsoon highways.'
  },
  {
    id: 'bus_padma_ac',
    name: 'Padma Express AC',
    manufacturer: 'BD Coachworks',
    category: 'Intercity AC Coach',
    hasAC: true,
    isDoubleDecker: false,
    priceBDT: 35000,
    topSpeedKmh: 128,
    horsepower: 360,
    fuelCapacityLiters: 400,
    seats: 40,
    handling: 8.6,
    braking: 8.7,
    length: 12.2,
    height: 3.45,
    defaultBodyColor: '#0ea5d8',
    defaultAccentColor: '#f5b81d',
    routeSign: 'DHAKA - PADMA BRIDGE - KHULNA',
    plate: 'DHAKA METRO-BA 15-8821',
    description: 'Aerodynamic long-distance AC coach built for the Dhaka-Mawa Expressway and Padma Bridge.'
  },
  {
    id: 'bus_brtc_double',
    name: 'Heritage Double-Decker',
    manufacturer: 'Dhaka Urban Works',
    category: 'Double-Decker',
    hasAC: false,
    isDoubleDecker: true,
    priceBDT: 48000,
    topSpeedKmh: 88,
    horsepower: 310,
    fuelCapacityLiters: 350,
    seats: 76,
    handling: 6.8,
    braking: 7.8,
    length: 11.2,
    height: 4.25,
    defaultBodyColor: '#c41e24',
    defaultAccentColor: '#facc15',
    routeSign: 'UTTARA - SHAHBAGH - MOTIJHEEL',
    plate: 'DHAKA METRO-BA 12-0076',
    description: 'Iconic twin-deck city transit bus carrying 76 passengers across major capital corridors.'
  },
  {
    id: 'bus_coxs_luxury',
    name: 'Coastal Royal Sleeper AC',
    manufacturer: 'Apex Bangla Motors',
    category: 'Luxury AC Coach',
    hasAC: true,
    isDoubleDecker: false,
    priceBDT: 85000,
    topSpeedKmh: 140,
    horsepower: 430,
    fuelCapacityLiters: 480,
    seats: 36,
    handling: 9.2,
    braking: 9.3,
    length: 12.8,
    height: 3.55,
    defaultBodyColor: '#16243a',
    defaultAccentColor: '#f5b81d',
    routeSign: "DHAKA - CHITTAGONG - COX'S BAZAR",
    plate: 'DHAKA METRO-BA 19-9901',
    description: 'Flagship multi-axle luxury AC sleeper coach with top-tier suspension for coastal express runs.'
  }
];

export const MAPS = [
  {
    id: 'map_dhaka',
    name: 'Dhaka',
    regionTag: 'Capital Metro & Flyovers',
    weather: 'ClearSunny',
    traffic: 5,
    difficulty: 3,
    description: 'Busy urban boulevards, Sayedabad & Gabtoli intercity terminals, and elevated expressways.'
  },
  {
    id: 'map_chittagong',
    name: 'Chittagong',
    regionTag: 'Port City & Coastal Hills',
    weather: 'MonsoonRain',
    traffic: 4,
    difficulty: 4,
    description: 'Industrial port corridors, Karnaphuli approaches, and wet winding coastal hills.'
  },
  {
    id: 'map_sylhet',
    name: 'Sylhet',
    regionTag: 'Tea Gardens & Rolling Hills',
    weather: 'FoggyMorning',
    traffic: 3,
    difficulty: 4,
    description: 'Lush emerald tea valleys, misty morning visibility, and scenic rain-soaked hill curves.'
  },
  {
    id: 'map_coxs_bazar',
    name: "Cox's Bazar",
    regionTag: 'Marine Drive & Coastline',
    weather: 'ClearSunny',
    traffic: 3,
    difficulty: 2,
    description: 'Sunlit coastal highway stretching beside the Bay of Bengal and beach terminals.'
  },
  {
    id: 'map_rajshahi',
    name: 'Rajshahi',
    regionTag: 'Padma Riverbank & Mango Belt',
    weather: 'ClearSunny',
    traffic: 2,
    difficulty: 2,
    description: 'Clean wide avenues, riverfront embankments, and smooth northern highway stretches.'
  },
  {
    id: 'map_khulna',
    name: 'Khulna',
    regionTag: 'Southwest River Delta',
    weather: 'MonsoonRain',
    traffic: 3,
    difficulty: 3,
    description: 'Rupsha Bridge crossings, monsoon delta highways, and busy regional bus stands.'
  },
  {
    id: 'map_rural_bd',
    name: 'Rural Bangladesh',
    regionTag: 'Paddy Fields & Village Roads',
    weather: 'ClearSunny',
    traffic: 2,
    difficulty: 4,
    description: 'Narrow village embankments flanked by lush green paddy fields, local bazars, and river ghats.'
  },
  {
    id: 'map_highways',
    name: 'National Highways (N1/N2)',
    regionTag: 'Intercity Express Corridors',
    weather: 'NightHighway',
    traffic: 4,
    difficulty: 3,
    description: 'High-speed multi-lane national highways with toll plazas and night intercity coach traffic.'
  },
  {
    id: 'map_padma_bridge',
    name: 'Padma Bridge',
    regionTag: 'Expressway & Iconic Mega-Bridge',
    weather: 'ClearSunny',
    traffic: 3,
    difficulty: 3,
    description: 'Dhaka-Mawa Expressway leading directly across the 6.15 km Padma Multipurpose Bridge.'
  }
];

export const ROUTES = [
  {
    id: 'route_dhaka_city',
    mapId: 'map_dhaka',
    name: 'Gabtoli -> Farmgate -> Motijheel',
    origin: 'Gabtoli Bus Terminal',
    destination: 'Motijheel Commercial Stand',
    distanceKm: 16.5,
    minutes: 12,
    rewardBDT: 6500,
    rewardXP: 120,
    stops: 6,
    notes: 'Navigate dense city intersections smoothly and align accurately inside marked passenger bays.'
  },
  {
    id: 'route_ctg_port',
    mapId: 'map_chittagong',
    name: 'AK Khan -> Agrabad -> Patenga Beach',
    origin: 'AK Khan Gate',
    destination: 'Patenga Coastal Stand',
    distanceKm: 24.0,
    minutes: 15,
    rewardBDT: 9200,
    rewardXP: 175,
    stops: 5,
    notes: 'Heavy monsoon rain reduces tire traction near port ramps. Keep windshield wipers and headlights active.'
  },
  {
    id: 'route_sylhet_tea',
    mapId: 'map_sylhet',
    name: 'Kodomtoli -> Malnicherra -> Jaflong Rd',
    origin: 'Kodomtoli Terminal',
    destination: 'Jaflong Valley Outpost',
    distanceKm: 42.0,
    minutes: 22,
    rewardBDT: 13500,
    rewardXP: 240,
    stops: 4,
    notes: 'Morning fog settles over tea estates. Use low beams and engine braking on winding descents.'
  },
  {
    id: 'route_coxs_marine',
    mapId: 'map_coxs_bazar',
    name: 'Kolatoli -> Inani -> Marine Drive',
    origin: 'Kolatoli Bus Stand',
    destination: 'Inani Beach Plaza',
    distanceKm: 34.5,
    minutes: 18,
    rewardBDT: 11800,
    rewardXP: 210,
    stops: 4,
    notes: 'Smooth coastal cruising along Marine Drive with clear sunlit ocean vistas.'
  },
  {
    id: 'route_rajshahi_padma',
    mapId: 'map_rajshahi',
    name: 'Shiroil -> Zero Point -> Natore Highway',
    origin: 'Shiroil Bus Terminal',
    destination: 'Natore Highway Gate',
    distanceKm: 29.0,
    minutes: 16,
    rewardBDT: 9800,
    rewardXP: 180,
    stops: 4,
    notes: 'Wide avenues and steady regional traffic along the northern corridor.'
  },
  {
    id: 'route_khulna_rupsha',
    mapId: 'map_khulna',
    name: 'Sonadanga -> Rupsha Bridge -> Bagerhat',
    origin: 'Sonadanga Terminal',
    destination: 'Bagerhat Regional Stand',
    distanceKm: 36.0,
    minutes: 20,
    rewardBDT: 11200,
    rewardXP: 200,
    stops: 5,
    notes: 'Cross Rupsha Bridge carefully during monsoon showers and stay on schedule.'
  },
  {
    id: 'route_rural_village',
    mapId: 'map_rural_bd',
    name: 'Upazila Bazar -> Paddy Embankment -> Ferry Ghat',
    origin: 'Upazila Bus Stand',
    destination: 'River Ferry Ghat',
    distanceKm: 18.0,
    minutes: 14,
    rewardBDT: 8400,
    rewardXP: 165,
    stops: 5,
    notes: 'Narrow village road surrounded by green rice fields. Watch closely for cyclists and market crossings.'
  },
  {
    id: 'route_n1_express',
    mapId: 'map_highways',
    name: 'Kanchpur -> Cumilla -> Feni Express (N1)',
    origin: 'Kanchpur Bridge',
    destination: 'Feni Highway Plaza',
    distanceKm: 82.0,
    minutes: 30,
    rewardBDT: 22000,
    rewardXP: 380,
    stops: 3,
    notes: 'Long-haul night intercity coach run. Manage fuel levels and overtake safely on N1.'
  },
  {
    id: 'route_padma_bridge',
    mapId: 'map_padma_bridge',
    name: 'Sayedabad -> Mawa Toll -> Padma Bridge -> Jajira',
    origin: 'Sayedabad Bus Terminal',
    destination: 'Jajira South Toll Plaza',
    distanceKm: 48.5,
    minutes: 19,
    rewardBDT: 15500,
    rewardXP: 275,
    stops: 4,
    notes: 'Cruise the Dhaka-Mawa Expressway, slow cleanly at the toll booth, and cross Padma Bridge.'
  }
];

export const GAME_MODES = [
  {
    id: 'Career',
    title: 'Career Mode',
    subtitle: 'Build your Bangladesh transport fleet and earn BDT across intercity contracts.',
    enabled: true
  },
  {
    id: 'FreeDrive',
    title: 'Free Drive',
    subtitle: 'Explore Bangladesh highways, bridges, and rural roads with no schedule pressure.',
    enabled: true
  },
  {
    id: 'PassengerTransport',
    title: 'Passenger Transport',
    subtitle: 'Terminal-to-terminal passenger pickup with comfort and punctuality bonuses.',
    enabled: true
  },
  {
    id: 'TimeChallenge',
    title: 'Time Challenge',
    subtitle: 'Beat tight express coach timetables between major division terminals.',
    enabled: true
  },
  {
    id: 'Multiplayer',
    title: 'Multiplayer Convoy (Architecture Ready)',
    subtitle: 'Reserved for future WebSocket/WebRTC convoy sync. Single-player modes are active in Stage 1.',
    enabled: false
  }
];

export const BODY_PAINT_SWATCHES = [
  { name: 'Bengal Sky', hex: '#0ea5d8' },
  { name: 'Emerald BD', hex: '#0e7a52' },
  { name: 'Dhaka Crimson', hex: '#c4272d' },
  { name: 'Pearl Coach', hex: '#edf2f7' },
  { name: 'Midnight Navy', hex: '#16243a' },
  { name: 'Royal Copper', hex: '#b45309' }
];

export const ACCENT_SWATCHES = [
  { name: 'Marigold Gold', hex: '#f5b81d' },
  { name: 'Pure White', hex: '#ffffff' },
  { name: 'Signal Red', hex: '#dc2626' },
  { name: 'Mint Teal', hex: '#10b981' }
];

export const LOADING_TIPS = [
  'Tip: Drag anywhere on the 3D viewport to inspect your coach from 360 degrees.',
  'Tip: Switch Weather in Settings to preview Monsoon Rain, Foggy Morning, or Night Highway lighting.',
  'Tip: Upgrade Engine and Brakes in Garage Customization before long Dhaka to Coxs Bazar routes.',
  'Tip: Press ESC on PC or tap Back on mobile to navigate quickly across dashboard screens.'
];

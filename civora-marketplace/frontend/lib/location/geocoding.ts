export interface GeocodedPlace {
  id: string;
  displayName: string;
  street: string;
  locality: string;
  state: string;
  lat: number;
  lng: number;
  source: 'nominatim' | 'directory' | 'gps';
}

export const NIGERIAN_LOCATIONS: GeocodedPlace[] = [
  { id: 'loc-surulere', displayName: 'Surulere, Lagos', street: 'Bode Thomas / Adeniran Ogunsanya', locality: 'Surulere', state: 'Lagos', lat: 6.4972, lng: 3.3566, source: 'directory' },
  { id: 'loc-ikeja', displayName: 'Ikeja, Lagos', street: 'Alausa / Oba Akran Avenue', locality: 'Ikeja', state: 'Lagos', lat: 6.6018, lng: 3.3515, source: 'directory' },
  { id: 'loc-vi', displayName: 'Victoria Island, Lagos', street: 'Adeola Odeku Street', locality: 'Victoria Island', state: 'Lagos', lat: 6.4281, lng: 3.4219, source: 'directory' },
  { id: 'loc-lekki', displayName: 'Lekki Phase 1, Lagos', street: 'Admiralty Way, Lekki Phase 1', locality: 'Lekki', state: 'Lagos', lat: 6.4474, lng: 3.4723, source: 'directory' },
  { id: 'loc-ikoyi', displayName: 'Ikoyi, Lagos', street: 'Bourdillon Road, Ikoyi', locality: 'Ikoyi', state: 'Lagos', lat: 6.4549, lng: 3.4346, source: 'directory' },
  { id: 'loc-yaba', displayName: 'Yaba, Lagos', street: 'Herbert Macaulay Way, Yaba', locality: 'Yaba', state: 'Lagos', lat: 6.5095, lng: 3.3711, source: 'directory' },
  { id: 'loc-apapa', displayName: 'Apapa, Lagos', street: 'Wharf Road, Apapa', locality: 'Apapa', state: 'Lagos', lat: 6.4488, lng: 3.359, source: 'directory' },
  { id: 'loc-ajah', displayName: 'Ajah, Lagos', street: 'Lekki-Epe Expressway, Ajah', locality: 'Ajah', state: 'Lagos', lat: 6.4698, lng: 3.5852, source: 'directory' },
  { id: 'loc-gbagada', displayName: 'Gbagada, Lagos', street: 'Gbagada Expressway', locality: 'Gbagada', state: 'Lagos', lat: 6.5538, lng: 3.3869, source: 'directory' },
  { id: 'loc-maryland', displayName: 'Maryland, Lagos', street: 'Ikorodu Road, Maryland', locality: 'Maryland', state: 'Lagos', lat: 6.5724, lng: 3.3673, source: 'directory' },
  { id: 'loc-festac', displayName: 'Festac Town, Lagos', street: '23 Road, Festac Town', locality: 'Festac', state: 'Lagos', lat: 6.4664, lng: 3.2835, source: 'directory' },
  { id: 'loc-ikorodu', displayName: 'Ikorodu, Lagos', street: 'Lagos Road, Ikorodu', locality: 'Ikorodu', state: 'Lagos', lat: 6.6194, lng: 3.5105, source: 'directory' },
  { id: 'loc-epe', displayName: 'Epe, Lagos', street: 'Itoikin Road, Epe', locality: 'Epe', state: 'Lagos', lat: 6.5841, lng: 3.9834, source: 'directory' },
  { id: 'loc-abuja-wuse', displayName: 'Wuse II, Abuja (FCT)', street: 'Adetokunbo Ademola Crescent, Wuse II', locality: 'Wuse II', state: 'FCT Abuja', lat: 9.0765, lng: 7.482, source: 'directory' },
  { id: 'loc-abuja-maitama', displayName: 'Maitama, Abuja (FCT)', street: 'Mississippi Street, Maitama', locality: 'Maitama', state: 'FCT Abuja', lat: 9.0882, lng: 7.4934, source: 'directory' },
  { id: 'loc-ph', displayName: 'Port Harcourt, Rivers', street: 'Aba Road, GRA Phase 2', locality: 'Port Harcourt', state: 'Rivers', lat: 4.8156, lng: 7.0498, source: 'directory' },
  { id: 'loc-ibadan', displayName: 'Ibadan, Oyo', street: 'Ring Road, Ibadan', locality: 'Ibadan', state: 'Oyo', lat: 7.3775, lng: 3.947, source: 'directory' },
  { id: 'loc-abeokuta', displayName: 'Abeokuta, Ogun', street: 'Oke-Ilewo, Abeokuta', locality: 'Abeokuta', state: 'Ogun', lat: 7.1475, lng: 3.3619, source: 'directory' },
  { id: 'loc-enugu', displayName: 'Enugu, Enugu', street: 'Independence Layout, Enugu', locality: 'Enugu', state: 'Enugu', lat: 6.4584, lng: 7.5464, source: 'directory' },
  { id: 'loc-kano', displayName: 'Kano, Kano', street: 'Nassarawa GRA, Kano', locality: 'Kano', state: 'Kano', lat: 12.0022, lng: 8.592, source: 'directory' },
  { id: 'loc-benin', displayName: 'Benin City, Edo', street: 'Sapele Road, GRA', locality: 'Benin City', state: 'Edo', lat: 6.335, lng: 5.6037, source: 'directory' },
];

function extractLocalityAndState(
  address?: Record<string, string>,
  fallbackDisplay?: string
): { street: string; locality: string; state: string } {
  const road =
    address?.road ||
    address?.pedestrian ||
    address?.neighbourhood ||
    address?.suburb ||
    '';
  const houseNumber = address?.house_number ? `${address.house_number} ` : '';
  const locality =
    address?.suburb ||
    address?.city_district ||
    address?.town ||
    address?.village ||
    address?.city ||
    address?.county ||
    fallbackDisplay?.split(',')[0]?.trim() ||
    'Lagos';
  const stateRaw =
    address?.state ||
    address?.region ||
    fallbackDisplay?.split(',')[1]?.trim() ||
    'Lagos';
  const state = stateRaw.replace(/\s+State$/i, '').trim() || 'Lagos';
  const street = `${houseNumber}${road}`.trim() || `${locality}, ${state}`;
  return { street, locality, state };
}

export function findNearestKnownPlace(lat: number, lng: number): GeocodedPlace {
  let best = NIGERIAN_LOCATIONS[0];
  let bestDist = Infinity;
  for (const loc of NIGERIAN_LOCATIONS) {
    const d = Math.hypot(loc.lat - lat, loc.lng - lng);
    if (d < bestDist) {
      bestDist = d;
      best = loc;
    }
  }
  return best;
}

export async function searchLocationSuggestions(query: string): Promise<GeocodedPlace[]> {
  const q = query.trim();
  if (q.length < 2) return NIGERIAN_LOCATIONS.slice(0, 6);

  const lower = q.toLowerCase();
  const localMatches = NIGERIAN_LOCATIONS.filter(
    (loc) =>
      loc.displayName.toLowerCase().includes(lower) ||
      loc.locality.toLowerCase().includes(lower) ||
      loc.state.toLowerCase().includes(lower) ||
      loc.street.toLowerCase().includes(lower)
  );

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=6&countrycodes=ng&q=${encodeURIComponent(q)}`;
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return localMatches;
    const rows = (await res.json()) as Array<{
      place_id: number;
      display_name: string;
      lat: string;
      lon: string;
      address?: Record<string, string>;
    }>;

    const remotePlaces: GeocodedPlace[] = rows.map((row) => {
      const parsed = extractLocalityAndState(row.address, row.display_name);
      return {
        id: `nom-${row.place_id}`,
        displayName: row.display_name,
        street: parsed.street,
        locality: parsed.locality,
        state: parsed.state,
        lat: Number(row.lat),
        lng: Number(row.lon),
        source: 'nominatim',
      };
    });

    // Combine remote Nominatim results first, followed by unique local directory matches
    const seen = new Set(remotePlaces.map((p) => `${p.locality.toLowerCase()}-${p.state.toLowerCase()}`));
    const merged = [
      ...remotePlaces,
      ...localMatches.filter((m) => !seen.has(`${m.locality.toLowerCase()}-${m.state.toLowerCase()}`)),
    ];
    return merged.slice(0, 8);
  } catch {
    return localMatches;
  }
}

export async function reverseGeocodeCoords(lat: number, lng: number): Promise<GeocodedPlace> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=json&addressdetails=1&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}`;
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
    });
    if (res.ok) {
      const data = (await res.json()) as {
        display_name?: string;
        address?: Record<string, string>;
      };
      const parsed = extractLocalityAndState(data.address, data.display_name);
      return {
        id: `pin-${lat.toFixed(5)}-${lng.toFixed(5)}`,
        displayName: data.display_name || `${parsed.locality}, ${parsed.state}`,
        street: parsed.street,
        locality: parsed.locality,
        state: parsed.state,
        lat,
        lng,
        source: 'nominatim',
      };
    }
  } catch {
    // Fallback below
  }

  const nearest = findNearestKnownPlace(lat, lng);
  return {
    id: `pin-${lat.toFixed(5)}-${lng.toFixed(5)}`,
    displayName: `${nearest.locality}, ${nearest.state} (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
    street: `Pinned near ${nearest.locality}`,
    locality: nearest.locality,
    state: nearest.state,
    lat,
    lng,
    source: 'gps',
  };
}

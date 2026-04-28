const distanceKm = (a, b) => {
  if (!a || !b) return null;
  const toRad = (value) => (value * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const haversine =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLng / 2) * Math.sin(dLng / 2) * Math.cos(lat1) * Math.cos(lat2);
  const c = 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
  return R * c;
};

const calculateDeliveryFee = (distance, feePer500m) => {
  if (!distance || !feePer500m) return 0;
  const segments = Math.ceil((distance * 1000) / 500);
  return segments * feePer500m;
};

module.exports = { distanceKm, calculateDeliveryFee };

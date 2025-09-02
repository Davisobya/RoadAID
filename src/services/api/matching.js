// Mock provider list for development
const mockProviders = [
  {
    id: 'm1',
    userType: 'mechanic',
    personalInfo: { name: 'Mike Mechanic' },
    businessInfo: {
      businessName: 'City Auto Garage',
      specializations: [
        { category: 'Engine Repair' },
        { category: 'Diagnostics' },
        { category: 'Brake System' },
      ],
    },
    location: { current: { coordinates: { latitude: 0.3476, longitude: 32.5825 } } },
    performance: { rating: 4.5, averageResponseTime: 18, completedJobs: 120, totalJobs: 130 },
  },
  {
    id: 'h1',
    userType: 'helper',
    personalInfo: { name: 'Henry Helper' },
    helperInfo: {
      services: [
        { name: 'Fuel Delivery', isAvailable: true },
        { name: 'Battery Jump', isAvailable: true },
        { name: 'Tire Change', isAvailable: true },
      ],
      availability: { emergencyAvailability: true },
    },
    location: { current: { coordinates: { latitude: 0.3300, longitude: 32.5700 } } },
    performance: { rating: 4.2, averageResponseTime: 15, completedJobs: 60, totalJobs: 65 },
  },
];

// Calculate distance between two coordinates using Haversine formula
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) ** 2 + Math.cos(lat1 * Math.PI/180) * Math.cos(lat2 * Math.PI/180) * Math.sin(dLon/2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

// Find nearby providers based on location and service type
export const findNearbyProviders = async (requestData) => {
  const { location, serviceType, problemCategory, maxDistance = 50, limit: resultLimit = 10 } = requestData;
  const { latitude, longitude } = location;

  // Add distance and filter by radius
  const withDistance = mockProviders
    .map(p => {
      const coords = p.location?.current?.coordinates;
      const distance = coords ? calculateDistance(latitude, longitude, coords.latitude, coords.longitude) : 9999;
      return { ...p, distance };
    })
    .filter(p => p.distance <= maxDistance);

  // Filter and rank
  const filtered = filterProvidersByService(withDistance, serviceType, problemCategory);
  const ranked = rankProviders(filtered, requestData);
  return ranked.slice(0, resultLimit);
};

// Filter providers by service type and problem category
const filterProvidersByService = (providers, serviceType, problemCategory) => {
  return providers.filter(provider => {
    if (serviceType === 'mechanic') {
      return provider.userType === 'mechanic' && hasMechanicSpecialization(provider, problemCategory);
    } else if (serviceType === 'helper') {
      return provider.userType === 'helper' && hasHelperService(provider, problemCategory);
    }
    return false;
  });
};

// Check if mechanic has the required specialization
const hasMechanicSpecialization = (provider, problemCategory) => {
  const specs = provider.businessInfo?.specializations || [];
  const map = {
    engine: ['Engine Repair', 'Diagnostics'],
    transmission: ['Transmission'],
    electrical: ['Electrical'],
    brake: ['Brake System'],
    tire: ['Quick Fixes'],
    battery: ['Electrical', 'Quick Fixes'],
    fuel: ['Quick Fixes'],
    other: ['Quick Fixes', 'Diagnostics'],
  };
  const required = map[problemCategory] || ['Diagnostics'];
  return specs.some(s => required.includes(s.category));
};

// Check if helper offers the required service
const hasHelperService = (provider, problemCategory) => {
  const services = provider.helperInfo?.services || [];
  const map = {
    tire: ['Tire Change'],
    battery: ['Battery Jump'],
    fuel: ['Fuel Delivery'],
    engine: ['Emergency Assistance'],
    transmission: ['Emergency Assistance'],
    electrical: ['Emergency Assistance'],
    brake: ['Emergency Assistance'],
    other: ['Emergency Assistance'],
  };
  const required = map[problemCategory] || ['Emergency Assistance'];
  return services.some(s => required.includes(s.name) && s.isAvailable);
};

// Rank providers by multiple criteria
const rankProviders = (providers, requestData) => {
  return providers
    .map(provider => {
      let score = 0;
      const distanceScore = Math.max(0, 100 - (provider.distance * 2));
      score += distanceScore * 0.4;
      const rating = provider.performance?.rating || 0;
      score += (rating * 20) * 0.3;
      const response = provider.performance?.averageResponseTime || 30;
      score += Math.max(0, 100 - (response * 2)) * 0.2;
      const completed = provider.performance?.completedJobs || 0;
      const total = provider.performance?.totalJobs || 1;
      score += ((completed / total) * 100) * 0.1;
      if (requestData.urgencyLevel === 'emergency') score += 20;
      return { ...provider, score: Math.round(score) };
    })
    .sort((a, b) => b.score - a.score);
};

export const getProviderDetails = async (providerId) => mockProviders.find(p => p.id === providerId) || null;
export const checkProviderAvailability = async (providerId) => true;
export const getEmergencyProviders = async (location, maxDistance = 30) => findNearbyProviders({ location, serviceType: 'helper', problemCategory: 'other', maxDistance, limit: 5 }); 
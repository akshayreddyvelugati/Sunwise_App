import axios from 'axios';
import Constants from 'expo-constants'; // Import Constants to access extra config
import { supabase } from './supabase';

// Access API keys from app.config.js
const NREL_API_KEY = Constants.expoConfig.extra.nrelApiKey || 'DEMO_KEY';
const Maps_API_KEY = Constants.expoConfig.extra.googleMapsApiKey;

// --- Constants for Solar Calculations ---
// Approximate conversion: 1 kW of solar panels typically needs 6-8 sq meters of roof space.
// Using an average for this estimation.
const SQM_PER_KW = 7; // square meters per kW of solar capacity

// Estimated average cost of solar installation in India per kW (INR)
// This is a dynamic value, you might want to fetch this from a more current source or allow user input.
const COST_PER_KW_INR = 60000; // ₹60,000 per kW

// Average residential electricity price in India (INR per kWh)
// This also varies by state/city and slab. Use a representative average.
const ELECTRICITY_PRICE_INR_PER_KWH = 7.5; // ₹7.5 per kWh

// Average CO2 emissions factor for electricity generation in India (kg CO2 per kWh)
// This is important for environmental impact calculation.
const CO2_EMISSION_FACTOR_KG_PER_KWH = 0.8; // Approx. 0.8 kg CO2 per kWh in India's grid mix

// Pre-defined major Indian cities for fallback
const INDIAN_CITIES = {
  'delhi': { lat: 28.6139, lon: 77.2090, description: 'Delhi, India' },
  'mumbai': { lat: 19.0760, lon: 72.8777, description: 'Mumbai, Maharashtra, India' },
  'kolkata': { lat: 22.5726, lon: 88.3639, description: 'Kolkata, West Bengal, India' },
  'chennai': { lat: 13.0827, lon: 80.2707, description: 'Chennai, Tamil Nadu, India' },
  'bangalore': { lat: 12.9716, lon: 77.5946, description: 'Bangalore, Karnataka, India' },
  'hyderabad': { lat: 17.3850, lon: 78.4867, description: 'Hyderabad, Telangana, India' },
  'ahmedabad': { lat: 23.0225, lon: 72.5714, description: 'Ahmedabad, Gujarat, India' },
  'pune': { lat: 18.5204, lon: 73.8567, description: 'Pune, Maharashtra, India' },
  'jaipur': { lat: 26.9124, lon: 75.7873, description: 'Jaipur, Rajasthan, India' },
  'lucknow': { lat: 26.8467, lon: 80.9462, description: 'Lucknow, Uttar Pradesh, India' },
  'kanpur': { lat: 26.4499, lon: 80.3319, description: 'Kanpur, Uttar Pradesh, India' },
  'nagpur': { lat: 21.1458, lon: 79.0882, description: 'Nagpur, Maharashtra, India' },
  'indore': { lat: 22.7196, lon: 75.8577, description: 'Indore, Madhya Pradesh, India' },
  'thane': { lat: 19.2183, lon: 72.9781, description: 'Thane, Maharashtra, India' },
  'bhopal': { lat: 23.2599, lon: 77.4126, description: 'Bhopal, Madhya Pradesh, India' },
  'visakhapatnam': { lat: 17.6868, lon: 83.2185, description: 'Visakhapatnam, Andhra Pradesh, India' },
  'patna': { lat: 25.5941, lon: 85.1376, description: 'Patna, Bihar, India' },
  'vadodara': { lat: 22.3072, lon: 73.1812, description: 'Vadodara, Gujarat, India' },
  'ghaziabad': { lat: 28.6692, lon: 77.4538, description: 'Ghaziabad, Uttar Pradesh, India' },
  'ludhiana': { lat: 30.9010, lon: 75.8573, description: 'Ludhiana, Punjab, India' },
  'nellore': { lat: 14.4426, lon: 79.9865, description: 'Nellore, Andhra Pradesh, India' },
  'ongole': { lat: 15.4530, lon: 80.0500, description: 'Ongole, Andhra Pradesh, India' },
  'warangal': { lat: 18.0000, lon: 79.5800, description: 'Warangal, Telangana, India' },
  'coimbatore': { lat: 11.0168, lon: 76.9558, description: 'Coimbatore, Tamil Nadu, India' },
  'mysore': { lat: 12.2958, lon: 76.6394, description: 'Mysore, Karnataka, India' },
  'guwahati': { lat: 26.1158, lon: 91.7086, description: 'Guwahati, Assam, India' },
  'chandigarh': { lat: 30.7333, lon: 76.7794, description: 'Chandigarh, India' },
  'dehradun': { lat: 30.3165, lon: 78.0322, description: 'Dehradun, Uttarakhand, India' },
  'thiruvananthapuram': { lat: 8.5241, lon: 76.9366, description: 'Thiruvananthapuram, Kerala, India' },
  'surat': { lat: 21.1702, lon: 72.8311, description: 'Surat, Gujarat, India' },
  'kochi': { lat: 9.9312, lon: 76.2673, description: 'Kochi, Kerala, India' },
  'nashik': { lat: 19.9975, lon: 73.7898, description: 'Nashik, Maharashtra, India' },
  'ranchi': { lat: 23.3441, lon: 85.3097, description: 'Ranchi, Jharkhand, India' },
  'agra': { lat: 27.1767, lon: 78.0081, description: 'Agra, Uttar Pradesh, India' },
  'varanasi': { lat: 25.3176, lon: 82.9739, description: 'Varanasi, Uttar Pradesh, India' },
  'amritsar': { lat: 31.6340, lon: 74.8723, description: 'Amritsar, Punjab, India' },
  'allahabad': { lat: 25.4358, lon: 81.8464, description: 'Prayagraj (Allahabad), Uttar Pradesh, India' },
  'vijayawada': { lat: 16.5062, lon: 80.6480, description: 'Vijayawada, Andhra Pradesh, India' },
  'madurai': { lat: 9.9252, lon: 78.1198, description: 'Madurai, Tamil Nadu, India' },
  'jodhpur': { lat: 26.2389, lon: 73.0243, description: 'Jodhpur, Rajasthan, India' },
  'raipur': { lat: 21.2514, lon: 81.6296, description: 'Raipur, Chhattisgarh, India' },
  'kota': { lat: 25.2138, lon: 75.8648, description: 'Kota, Rajasthan, India' },
  'guntur': { lat: 16.3067, lon: 80.4365, description: 'Guntur, Andhra Pradesh, India' },
  'tirupati': { lat: 13.6288, lon: 79.4192, description: 'Tirupati, Andhra Pradesh, India' },
  'hubli': { lat: 15.3647, lon: 75.1240, description: 'Hubli, Karnataka, India' },
  'mangalore': { lat: 12.9141, lon: 74.8560, description: 'Mangalore, Karnataka, India' },
  'tiruchirappalli': { lat: 10.7905, lon: 78.7047, description: 'Tiruchirappalli, Tamil Nadu, India' },
  'trivandrum': { lat: 8.5241, lon: 76.9366, description: 'Trivandrum, Kerala, India' }
};

// --- Location Search (with improved error handling) ---
export const searchLocations = async (query) => {
  console.log('searchLocations called with query:', query);
  if (!query || query.length < 3) return [];

  // First try local database match for quick response and offline support
  const normalizedQuery = query.toLowerCase().trim();
  console.log('Normalized query:', normalizedQuery);
  
  const localMatches = Object.keys(INDIAN_CITIES)
    .filter(city => city.includes(normalizedQuery) || 
               INDIAN_CITIES[city].description.toLowerCase().includes(normalizedQuery))
    .map(city => ({
      place_id: city, // Use city name as place_id for local matches
      description: INDIAN_CITIES[city].description,
      isLocalMatch: true
    }));
  
  console.log('Local database matches:', localMatches);
  
  if (localMatches.length > 0) {
    return localMatches;
  }

  // Try Google Places API as backup (with fixed parameters)
  try {
    console.log('No local matches, trying Google Places API');
    const url = `https://maps.googleapis.com/maps/api/place/autocomplete/json`;
    const params = {
      key: Maps_API_KEY,
      input: query,
      components: 'country:in', // Restrict to India for more relevant results
      language: 'en',
      // Fixed: Don't mix types
      types: 'geocode' // Search for geographic locations
    };

    const response = await axios.get(url, { params });
    console.log('Google Places API response status:', response.data.status);
    
    if (response.data.status === 'OK') {
      return response.data.predictions.map(prediction => ({
        place_id: prediction.place_id,
        description: prediction.description,
      }));
    } else if (response.data.status === 'ZERO_RESULTS') {
      return [];
    } else {
      console.error('Google Places Autocomplete Error:', response.data.status, response.data.error_message);
      // Return an empty array instead of throwing error
      return [];
    }
  } catch (error) {
    console.error('API call error for location search:', error);
    
    // Last fallback: return general cities matching the first letter
    const fuzzyMatches = Object.keys(INDIAN_CITIES)
      .filter(city => city.startsWith(normalizedQuery.charAt(0)))
      .map(city => ({
        place_id: city,
        description: INDIAN_CITIES[city].description,
        isLocalMatch: true
      }));
    
    return fuzzyMatches.length > 0 ? fuzzyMatches.slice(0, 5) : [];
  }
};

export const getPlaceDetails = async (placeId) => {
  console.log('getPlaceDetails called with placeId:', placeId);
  if (!placeId) return null;

  // Check if this is a local database match
  if (INDIAN_CITIES[placeId]) {
    console.log('Found direct match in local database:', placeId);
    const cityData = INDIAN_CITIES[placeId];
    
    return {
      lat: cityData.lat,
      lon: cityData.lon,
      formattedAddress: cityData.description,
    };
  }

  // For any non-matched location, create a default location
  // This ensures the app always returns something
  try {
    // Try Google Places API
    console.log('Attempting Google Places API details lookup');
    const url = `https://maps.googleapis.com/maps/api/place/details/json`;
    const params = {
      key: Maps_API_KEY,
      place_id: placeId,
      fields: 'geometry,formatted_address', // Request latitude, longitude, and formatted address
    };

    const response = await axios.get(url, { params });
    console.log('Google Places Details API response status:', response.data.status);
    
    if (response.data.status === 'OK') {
      const { geometry, formatted_address } = response.data.result;
      return {
        lat: geometry.location.lat,
        lon: geometry.location.lng,
        formattedAddress: formatted_address,
      };
    } else {
      // Try to match with something from our database as fallback
      // This ensures we always return a valid location
      console.log('API failed, using fallback location');
      // Default to a central location in India if nothing else works
      return {
        lat: 20.5937,
        lon: 78.9629,
        formattedAddress: placeId || "India" // Use the original input as address
      };
    }
  } catch (error) {
    console.error('API call error for place details:', error);
    
    // Even if everything fails, return a default location
    // This ensures the app never crashes
    console.log('Using default location as last resort');
    return {
      lat: 20.5937,
      lon: 78.9629, 
      formattedAddress: placeId || "India" // Use the original input as address
    };
  }
};

// Fallback solar calculation based on latitude and roof size
const calculateSolarPotentialFallback = (lat, roof_size_sqm) => {
  // Mathematical model for solar calculation when API fails
  // This uses average solar irradiance based on latitude
  const system_capacity_kw = Math.min(Math.max(roof_size_sqm / SQM_PER_KW, 1), 20);
  
  // Approximate solar irradiance (kWh/m²/day) based on latitude in India
  let solarIrradiance;
  const absLat = Math.abs(lat);
  
  if (absLat < 15) {
    solarIrradiance = 5.5; // Southern India (higher irradiance)
  } else if (absLat < 23) {
    solarIrradiance = 5.2; // Central India
  } else {
    solarIrradiance = 4.8; // Northern India (lower irradiance)
  }
  
  // Calculate annual production (kWh) - simplified formula
  // Efficiency factors: inverter (0.96), system losses (0.86), tilt & orientation (0.9)
  const efficiencyFactor = 0.96 * 0.86 * 0.9;
  const ac_annual_kwh = system_capacity_kw * solarIrradiance * 365 * efficiencyFactor;
  
  // Calculate derived values
  const cost_savings_per_year_inr = ac_annual_kwh * ELECTRICITY_PRICE_INR_PER_KWH;
  const estimated_installation_cost_inr = system_capacity_kw * COST_PER_KW_INR;
  const payback_period_years = estimated_installation_cost_inr / cost_savings_per_year_inr;
  const co2_saved_kg = ac_annual_kwh * CO2_EMISSION_FACTOR_KG_PER_KWH;
  
  return {
    ac_annual: ac_annual_kwh,
    solrad_annual: solarIrradiance * 365, // Annual solar radiation
    roof_size_sqm: roof_size_sqm,
    system_capacity_kw: system_capacity_kw,
    cost_savings_per_year: cost_savings_per_year_inr,
    estimated_installation_cost: estimated_installation_cost_inr,
    payback_period: isFinite(payback_period_years) && payback_period_years > 0 ? payback_period_years : null,
    co2_saved_kg: co2_saved_kg,
    is_fallback_calculation: true
  };
};

// --- Solar Estimation (NREL PVWatts API) ---
export const getSolarEstimation = async ({ lat, lon, roof_size_sqm }) => {
  console.log('getSolarEstimation inputs:', { lat, lon, roof_size_sqm });

  // Calculate system capacity in kW from roof size in square meters
  // NREL PVWatts recommends system_capacity between 1 and 20 kW for residential.
  // We'll cap it to avoid overly large calculations or API errors.
  const system_capacity_kw = Math.min(Math.max(roof_size_sqm / SQM_PER_KW, 1), 20);
  console.log('Calculated system_capacity (kW):', system_capacity_kw);

  const url = `https://developer.nrel.gov/api/pvwatts/v8.json`;
  const params = {
    api_key: NREL_API_KEY,
    lat,
    lon,
    system_capacity: system_capacity_kw,
    azimuth: 180, // South-facing for max output in Northern Hemisphere (typical for India)
    tilt: lat > 0 ? lat : 20, // Optimal tilt often close to latitude, default to 20 for versatility
    array_type: 1, // Fixed-open rack (common for residential)
    module_type: 1, // Standard modules
    losses: 14, // Typical system losses (e.g., shading, temperature, wiring)
    bifaciality: 0, // Not using bifacial modules by default
  };

  try {
    const response = await axios.get(url, { params });
    console.log('NREL V8 API response:', response.data);

    if (response.data.errors && response.data.errors.length > 0) {
      throw new Error(response.data.errors[0]);
    }

    const output = response.data.outputs;

    // Calculate derived values based on NREL output and defined constants
    const ac_annual_kwh = output.ac_annual;
    const cost_savings_per_year_inr = ac_annual_kwh * ELECTRICITY_PRICE_INR_PER_KWH;
    const estimated_installation_cost_inr = system_capacity_kw * COST_PER_KW_INR;
    const payback_period_years = estimated_installation_cost_inr / cost_savings_per_year_inr;
    const co2_saved_kg = ac_annual_kwh * CO2_EMISSION_FACTOR_KG_PER_KWH;

    return {
      ac_annual: ac_annual_kwh,
      solrad_annual: output.solrad_annual, // Solar radiation data
      roof_size_sqm: roof_size_sqm,
      system_capacity_kw: system_capacity_kw,
      cost_savings_per_year: cost_savings_per_year_inr,
      estimated_installation_cost: estimated_installation_cost_inr,
      payback_period: isFinite(payback_period_years) && payback_period_years > 0 ? payback_period_years : null, // Handle division by zero or negative savings
      co2_saved_kg: co2_saved_kg,
      // You can add more outputs if needed, e.g., monthly production: output.ac_monthly
    };

  } catch (error) {
    console.error('NREL API error:', error.message, error.response?.data);
    console.log('Falling back to mathematical model for solar estimation');
    
    // Use the fallback calculation when the API fails
    return calculateSolarPotentialFallback(lat, roof_size_sqm);
  }
};

// --- Supabase functions (placeholder - ensure these are correctly implemented) ---
// For demonstration, these are stubs. Replace with your actual Supabase implementation.
export const insertSolarEstimation = async (data) => {
  console.log('Inserting solar estimation data to Supabase:', data);
  const { error } = await supabase.from('solar_estimations').insert([data]);
  if (error) throw error;
  return true;
};

export const getCurrentUser = async () => {
  const user = supabase.auth.user();
  if (!user) throw new Error('No user logged in');
  return user;
};
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  Platform,
  SafeAreaView,
  KeyboardAvoidingView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { theme } from '../theme';
import { useNavigation } from '@react-navigation/native';
import { supabase } from '../constants/supabase';

// Constants for API calls
const GOOGLE_MAPS_API_KEY = 'AIzaSyB57jQZd6bU6p1JYwXVkP9zOcywiWQfHis';
const NREL_API_KEY = 'AOayXP4XXXyy8aAgfELW2q4tQDZLTun6JQooDZgu';

const SolarScopeScreen = () => {
  const [address, setAddress] = useState('');
  const [roofSize, setRoofSize] = useState('');
  const [unit, setUnit] = useState('m²');
  const [locationResults, setLocationResults] = useState([]);
  const [locationLoading, setLocationLoading] = useState(false);
  const [estimationLoading, setEstimationLoading] = useState(false);
  const [estimationError, setEstimationError] = useState('');
  const [addressError, setAddressError] = useState('');
  const [roofSizeError, setRoofSizeError] = useState('');
  const [gettingLocation, setGettingLocation] = useState(false);
  const [locationFocused, setLocationFocused] = useState(false);
  const navigation = useNavigation();

  // Handle location input change
  const handleLocationChange = (text) => {
    setAddress(text);
    setAddressError('');
    
    if (text.length > 2) {
      fetchLocationSuggestions(text);
    } else {
      setLocationResults([]);
    }
  };

  // Fetch location suggestions from Google Places API
  const fetchLocationSuggestions = async (input) => {
    try {
      setLocationLoading(true);
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(input)}&key=${GOOGLE_MAPS_API_KEY}&types=address`
      );
      const data = await response.json();
      
      if (data.status === 'OK') {
        setLocationResults(data.predictions);
      } else {
        console.error('Error fetching location suggestions:', data.status);
      }
    } catch (error) {
      console.error('Error fetching location suggestions:', error);
    } finally {
      setLocationLoading(false);
    }
  };

  // Handle location selection
  const handleLocationSelect = (location) => {
    setAddress(location.description);
    setLocationResults([]);
    setAddressError('');
  };

  // Get current location
  const handleUseCurrentLocation = async () => {
    try {
      setGettingLocation(true);
      
      let { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Permission to access location was denied');
        return;
      }
      
      let location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;
      
      // Reverse geocode to get address
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${GOOGLE_MAPS_API_KEY}`
      );
      
      const data = await response.json();
      
      if (data.status === 'OK' && data.results.length > 0) {
        const formattedAddress = data.results[0].formatted_address;
        setAddress(formattedAddress);
        setAddressError('');
      } else {
        Alert.alert('Error', 'Could not determine your address');
      }
    } catch (error) {
      console.error('Error getting current location:', error);
      Alert.alert('Error', 'Failed to get your current location');
    } finally {
      setGettingLocation(false);
    }
  };

  // Validate inputs
  const validateInputs = () => {
    let isValid = true;
    
    if (!address.trim()) {
      setAddressError('Please enter a valid location');
      isValid = false;
    }
    
    if (!roofSize.trim() || isNaN(parseFloat(roofSize)) || parseFloat(roofSize) <= 0) {
      setRoofSizeError('Please enter a valid roof size');
      isValid = false;
    }
    
    return isValid;
  };

  // Check if can calculate
  const canCalculate = () => {
    return address.trim() !== '' && roofSize.trim() !== '' && !isNaN(parseFloat(roofSize)) && parseFloat(roofSize) > 0;
  };

  // Handle calculate button press
  const handleCalculate = async () => {
    if (!validateInputs()) {
      return;
    }
    
    try {
      setEstimationLoading(true);
      setEstimationError('');
      
      // Get coordinates from address
      const geocodeResponse = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${GOOGLE_MAPS_API_KEY}`
      );
      
      const geocodeData = await geocodeResponse.json();
      
      if (geocodeData.status !== 'OK' || !geocodeData.results.length) {
        throw new Error('Could not determine coordinates for the address');
      }
      
      const { lat, lng } = geocodeData.results[0].geometry.location;
      
      // Convert roof size to square meters if needed
      let roofSizeInSqm = parseFloat(roofSize);
      if (unit === 'sq ft') {
        roofSizeInSqm = roofSizeInSqm * 0.092903;
      } else if (unit === 'sq yd') {
        roofSizeInSqm = roofSizeInSqm * 0.836127;
      }
      
      // Calculate system capacity based on roof size
      // Typical solar panel: 1.7 m² per panel, 330W per panel
      const systemCapacityKW = (roofSizeInSqm / 1.7) * 0.33;
      
      // Fetch solar resource data from NREL API
      const nrelResponse = await fetch(
        `https://developer.nrel.gov/api/pvwatts/v6.json?api_key=${NREL_API_KEY}&lat=${lat}&lon=${lng}&system_capacity=${systemCapacityKW.toFixed(2)}&azimuth=180&tilt=20&array_type=1&module_type=1&losses=14`
      );
      
      const nrelData = await nrelResponse.json();
      
      if (!nrelData.outputs) {
        throw new Error('Failed to get solar estimation data');
      }
      
      // Calculate results
      const annualGeneration = nrelData.outputs.ac_annual; // kWh per year
      const electricityRate = 7.5; // Rs per kWh - average in India
      const annualSavings = annualGeneration * electricityRate;
      const co2PerKwh = 0.82; // kg CO2 per kWh - India's grid emission factor
      const co2Saved = annualGeneration * co2PerKwh;
      
      // Calculate installation cost (rough estimate)
      const costPerWatt = 60; // Rs per watt - typical in India
      const installationCost = systemCapacityKW * 1000 * costPerWatt;
      
      // Calculate payback period
      const paybackPeriod = installationCost / annualSavings;
      
      const estimation = {
        address,
        roof_size_sqm: roofSizeInSqm,
        system_capacity_kw: systemCapacityKW,
        estimated_kwh_per_year: annualGeneration,
        cost_savings_per_year: annualSavings,
        co2_saved_kg: co2Saved,
        estimated_installation_cost_inr: installationCost,
        payback_period_years: paybackPeriod,
        lat, 
        lng,
        is_fallback_calculation: false
      };
      
      // Navigate to results screen with estimation data
      navigation.navigate('SolarScopeResults', { estimation });
      
      // Save estimation to database if user is logged in
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          try {
            const { error } = await supabase.from('solar_estimations').insert([
              {
                user_id: user.id,
                address,
                roof_size_sqm: roofSizeInSqm,
                system_capacity_kw: systemCapacityKW,
                estimated_kwh_per_year: annualGeneration,
                cost_savings_per_year: annualSavings,
                co2_saved_kg: co2Saved,
                estimated_installation_cost_inr: installationCost,
                payback_period_years: paybackPeriod,
                lat,
                lng,
                created_at: new Date().toISOString()
              }
            ]);
            
            if (error) {
              console.error('Error saving estimation:', error);
            }
          } catch (error) {
            console.error('Error saving estimation:', error);
          }
        }
      } catch (error) {
        console.error('Error checking user:', error);
      }
      
    } catch (error) {
      console.error('Calculation error:', error);
      setEstimationError('Failed to calculate solar potential. Please try again.');
    } finally {
      setEstimationLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <ScrollView 
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <Text style={styles.title}>SolarScope</Text>
            <Text style={styles.subtitle}>Calculate your solar potential and savings</Text>
          </View>
          
          <View style={styles.card}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Location</Text>
              <View style={[
                styles.inputContainer, 
                locationFocused && styles.inputFocused,
                addressError ? styles.inputError : null
              ]}>
                <Ionicons name="location-outline" size={20} color="#9CA3AF" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Enter your address"
                  value={address}
                  onChangeText={handleLocationChange}
                  onFocus={() => setLocationFocused(true)}
                  onBlur={() => setLocationFocused(false)}
                  placeholderTextColor="#9CA3AF"
                />
                {locationLoading && (
                  <ActivityIndicator size="small" color={theme.colors.primary} style={styles.inputRightIcon} />
                )}
              </View>
              {addressError ? <Text style={styles.errorText}>{addressError}</Text> : null}
              
              <TouchableOpacity 
                style={styles.currentLocationBtn}
                onPress={handleUseCurrentLocation}
                disabled={gettingLocation}
              >
                {gettingLocation ? (
                  <ActivityIndicator size="small" color={theme.colors.primary} />
                ) : (
                  <>
                    <Ionicons name="navigate" size={16} color={theme.colors.primary} style={styles.currentLocationIcon} />
                    <Text style={styles.currentLocationText}>Use my current location</Text>
                  </>
                )}
              </TouchableOpacity>
              
              {locationResults.length > 0 && (
                <View style={styles.locationResults}>
                  {locationResults.map((location, index) => (
                    <TouchableOpacity
                      key={location.place_id}
                      style={[
                        styles.locationItem,
                        index === locationResults.length - 1 ? null : styles.locationItemBorder
                      ]}
                      onPress={() => handleLocationSelect(location)}
                    >
                      <Ionicons name="location" size={16} color="#9CA3AF" style={styles.locationItemIcon} />
                      <Text style={styles.locationItemText} numberOfLines={2}>{location.description}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Roof Size</Text>
              <View style={styles.roofSizeRow}>
                <View style={[
                  styles.inputContainer, 
                  styles.roofSizeInput, 
                  roofSizeError ? styles.inputError : null
                ]}>
                  <Ionicons name="home-outline" size={20} color="#9CA3AF" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Enter roof size"
                    value={roofSize}
                    onChangeText={(text) => {
                      setRoofSize(text);
                      setRoofSizeError('');
                    }}
                    keyboardType="numeric"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
                
                <View style={styles.unitSelector}>
                  {['m²', 'sq ft', 'sq yd'].map((unitOption) => (
                    <TouchableOpacity
                      key={unitOption}
                      style={[
                        styles.unitOption,
                        unit === unitOption && styles.unitOptionSelected
                      ]}
                      onPress={() => setUnit(unitOption)}
                    >
                      <Text
                        style={[
                          styles.unitText,
                          unit === unitOption && styles.unitTextSelected
                        ]}
                      >
                        {unitOption}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              {roofSizeError ? <Text style={styles.errorText}>{roofSizeError}</Text> : null}
            </View>
            
            {estimationError ? (
              <Text style={styles.estimationErrorText}>{estimationError}</Text>
            ) : null}
            
            <TouchableOpacity
              style={[
                styles.calculateButton,
                !canCalculate() && styles.calculateButtonDisabled
              ]}
              onPress={handleCalculate}
              disabled={!canCalculate() || estimationLoading}
            >
              {estimationLoading ? (
                <ActivityIndicator color="white" size="small" />
              ) : (
                <>
                  <Ionicons name="calculator-outline" size={20} color="white" style={styles.calculateIcon} />
                  <Text style={styles.calculateText}>Calculate Solar Potential</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
          
          <View style={styles.infoCard}>
            <View style={styles.infoHeader}>
              <Ionicons name="information-circle-outline" size={24} color={theme.colors.primary} />
              <Text style={styles.infoTitle}>How it works</Text>
            </View>
            <Text style={styles.infoText}>
              SolarScope uses your location and roof size to estimate solar panel potential, 
              cost savings, and environmental impact. We calculate based on local sunlight data 
              and typical installation costs in your region.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollView: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? 24 : 16,
    paddingHorizontal: 20,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: theme.colors.primary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: theme.colors.textSecondary,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    ...theme.shadows.medium,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingHorizontal: 16,
    height: 56,
  },
  inputFocused: {
    borderColor: theme.colors.primary,
    borderWidth: 1.5,
  },
  inputError: {
    borderColor: theme.colors.error,
  },
  inputIcon: {
    marginRight: 12,
  },
  inputRightIcon: {
    marginLeft: 8,
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 16,
    color: theme.colors.text,
  },
  errorText: {
    color: theme.colors.error,
    fontSize: 14,
    marginTop: 4,
    marginLeft: 4,
  },
  currentLocationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    marginTop: 8,
  },
  currentLocationIcon: {
    marginRight: 8,
  },
  currentLocationText: {
    color: theme.colors.primary,
    fontWeight: '600',
    fontSize: 14,
  },
  locationResults: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginTop: 4,
    ...theme.shadows.medium,
    borderWidth: 1,
    borderColor: theme.colors.border,
    maxHeight: 200,
  },
  locationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  locationItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  locationItemIcon: {
    marginRight: 12,
  },
  locationItemText: {
    flex: 1,
    fontSize: 14,
    color: theme.colors.text,
  },
  roofSizeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  roofSizeInput: {
    flex: 1,
    marginRight: 12,
  },
  unitSelector: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
    overflow: 'hidden',
  },
  unitOption: {
    paddingVertical: 12,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unitOptionSelected: {
    backgroundColor: theme.colors.primary,
  },
  unitText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
  },
  unitTextSelected: {
    color: 'white',
  },
  estimationErrorText: {
    color: theme.colors.error,
    fontSize: 14,
    marginBottom: 16,
    textAlign: 'center',
  },
  calculateButton: {
    flexDirection: 'row',
    backgroundColor: theme.colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.small,
  },
  calculateButtonDisabled: {
    backgroundColor: theme.colors.border,
  },
  calculateIcon: {
    marginRight: 8,
  },
  calculateText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
  },
  infoCard: {
    backgroundColor: theme.colors.primaryLight,
    borderRadius: 20,
    padding: 24,
    marginBottom: 32,
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.primary,
    marginLeft: 8,
  },
  infoText: {
    fontSize: 14,
    lineHeight: 22,
    color: theme.colors.text,
  },
});

export default SolarScopeScreen;
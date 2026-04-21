import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Platform,
  SafeAreaView,
  Animated,
  ActivityIndicator,
  Alert,
  Switch,
  Modal,
} from 'react-native';
import { theme } from '../theme';
import { Picker } from '@react-native-picker/picker';
import { getCurrentUser } from '../constants/solar';
import { supabase } from '../constants/supabase';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

const today = new Date();
const dateString = today.toLocaleDateString('en-US', { 
  weekday: 'short', 
  month: 'short', 
  day: 'numeric' 
});

const getSuggestion = (meat, transport) => {
  if (meat !== 'none') {
    return {
      title: 'Try a vegetarian meal',
      desc: 'Having a vegetarian day reduces your carbon footprint',
      co2: '2.8kg CO₂ saved',
      icon: '🍎',
      color: theme.colors.primaryLight,
    };
  }
  if (transport === 'car') {
    return {
      title: 'Use public transport',
      desc: 'Switching to public transport reduces emissions',
      co2: '1.5kg CO₂ saved',
      icon: '🚌',
      color: theme.colors.accentLight,
    };
  }
  return {
    title: 'Great job!',
    desc: 'You are making sustainable choices today!',
    co2: 'Keep it up!',
    icon: '😊',
    color: theme.colors.primaryLight,
  };
};

const getCO2 = (meat, transport) => {
  let co2 = 2.0; // base value
  if (meat === 'high') co2 += 2.0;
  else if (meat === 'medium') co2 += 1.0;
  else if (meat === 'low') co2 += 0.5;
  if (transport === 'car') co2 += 1.5;
  else if (transport === 'public') co2 += 0.5;
  // bike/walk adds nothing
  return co2;
};

const getBelowAvg = (co2) => {
  const avg = 5.0;
  const percent = Math.max(0, Math.round(((avg - co2) / avg) * 100));
  return percent;
};

const HabitTrackerScreen = () => {
  const [tab, setTab] = useState('today');
  const [meat, setMeat] = useState('none');
  const [transport, setTransport] = useState('public');
  const [isLoading, setIsLoading] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));
  const [acceptedChallenges, setAcceptedChallenges] = useState([]);
  
  // What If scenario states
  const [showWhatIf, setShowWhatIf] = useState(false);
  const [whatIfMeat, setWhatIfMeat] = useState('none');
  const [whatIfTransport, setWhatIfTransport] = useState('public');

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  const co2 = getCO2(meat, transport);
  const belowAvg = getBelowAvg(co2);
  const suggestion = getSuggestion(meat, transport);
  
  // Calculate what-if CO2 impact
  const getWhatIfCO2 = () => {
    let baseCO2 = getCO2(whatIfMeat, whatIfTransport);
    
    return {
      current: co2,
      whatIf: baseCO2,
      savings: co2 - baseCO2,
      percentReduction: ((co2 - baseCO2) / co2 * 100).toFixed(1)
    };
  };

  const whatIfResults = getWhatIfCO2();

  const handleSave = async () => {
    setIsLoading(true);
    try {
      const user = await getCurrentUser();
      if (!user) throw new Error('Not logged in');
      const entry = {
        user_id: user.id,
        date: new Date().toISOString().slice(0, 10),
        meat_meals: meat,
        transport_mode: transport,
        co2_emissions_kg: co2,
        suggestion: suggestion.title,
      };
      const { error } = await supabase.from('habit_entries').insert([entry]);
      if (error) throw error;
      Alert.alert('Success', 'Habits saved to your profile!');
    } catch (error) {
      console.error('Error saving habits:', error);
      Alert.alert('Error', error.message || 'Failed to save habits.');
    } finally {
      setIsLoading(false);
    }
  };

  const challenges = [
    {
      title: 'Meatless Week',
      desc: 'Go vegetarian for a full week',
      points: 100,
      difficulty: 'medium',
    },
    {
      title: 'Zero Waste Day',
      desc: 'Generate no waste for a day',
      points: 50,
      difficulty: 'easy',
    },
    {
      title: 'Eco Transport Month',
      desc: 'Use only public transport or cycling for a month',
      points: 300,
      difficulty: 'hard',
    },
  ];

  const handleAccept = (index) => {
    if (!acceptedChallenges.includes(index)) {
      setAcceptedChallenges([...acceptedChallenges, index]);
      Alert.alert('Challenge accepted');
    }
  };

  // Add What If Modal
  const renderWhatIfModal = () => (
    <Modal
      animationType="slide"
      transparent={true}
      visible={showWhatIf}
      onRequestClose={() => setShowWhatIf(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Lifestyle Impact Calculator</Text>
            <TouchableOpacity onPress={() => setShowWhatIf(false)}>
              <Ionicons name="close" size={24} color={theme.colors.text} />
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.modalScroll}>
            <Text style={styles.scenarioLabel}>If I changed my diet to:</Text>
            <View style={styles.cardInput}>
              <Picker
                selectedValue={whatIfMeat}
                onValueChange={setWhatIfMeat}
                style={styles.picker}
                itemStyle={styles.pickerItem}
              >
                <Picker.Item label="No meat (Vegetarian/Vegan)" value="none" />
                <Picker.Item label="Low meat consumption" value="low" />
                <Picker.Item label="Medium meat consumption" value="medium" />
                <Picker.Item label="High meat consumption" value="high" />
              </Picker>
            </View>
            
            <Text style={styles.scenarioLabel}>If I used this transport:</Text>
            <View style={styles.cardInput}>
              <Picker
                selectedValue={whatIfTransport}
                onValueChange={setWhatIfTransport}
                style={styles.picker}
                itemStyle={styles.pickerItem}
              >
                <Picker.Item label="Public Transport" value="public" />
                <Picker.Item label="Car" value="car" />
                <Picker.Item label="Bike/Walk" value="bike" />
              </Picker>
            </View>
            
            <View style={styles.resultsCard}>
              <Text style={styles.resultsTitle}>Projected Impact</Text>
              <View style={styles.resultsRow}>
                <View style={styles.resultsColumn}>
                  <Text style={styles.resultsLabel}>Current CO₂</Text>
                  <Text style={styles.resultsValue}>{whatIfResults.current.toFixed(1)} kg</Text>
                </View>
                <View style={styles.resultsColumn}>
                  <Text style={styles.resultsLabel}>New CO₂</Text>
                  <Text style={styles.resultsValue}>{whatIfResults.whatIf.toFixed(1)} kg</Text>
                </View>
              </View>
              
              {whatIfResults.savings > 0 ? (
              <View style={styles.savingsRow}>
                <MaterialCommunityIcons name="leaf" size={20} color={theme.colors.success} />
                <Text style={styles.savingsText}>
                  You could save {whatIfResults.savings.toFixed(1)} kg CO₂ ({whatIfResults.percentReduction}% reduction)
                </Text>
              </View>
              ) : (
                <View style={styles.savingsRow}>
                  <MaterialCommunityIcons name="alert" size={20} color={theme.colors.error} />
                  <Text style={[styles.savingsText, {color: theme.colors.error}]}>
                    This would increase your CO₂ by {Math.abs(whatIfResults.savings).toFixed(1)} kg
                  </Text>
                </View>
              )}
              
              <View style={styles.impactVisual}>
                <View style={styles.impactBarContainer}>
                  <View style={[styles.impactBar, { width: '100%', backgroundColor: theme.colors.error }]} />
                  <View 
                    style={[
                      styles.impactBar, 
                      { 
                        width: `${100 - Math.max(0, parseFloat(whatIfResults.percentReduction))}%`,
                        backgroundColor: theme.colors.success
                      }
                    ]} 
                  />
                </View>
                <Text style={styles.impactText}>
                  {whatIfResults.savings > 0 ? 'Potential reduction' : 'Potential increase'}
                </Text>
              </View>
            </View>
            
            <TouchableOpacity 
              style={styles.applyButton}
              onPress={() => {
                setMeat(whatIfMeat);
                setTransport(whatIfTransport);
                setShowWhatIf(false);
              }}
            >
              <Text style={styles.applyButtonText}>Apply These Changes</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
        <ScrollView style={styles.scrollView}>
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>GreenGuard Habit Tracker</Text>
              <Text style={styles.subtitle}>{dateString}</Text>
            </View>
            
            <View style={styles.userInfo}>
              <View style={styles.userPoints}>
                <Text style={styles.pointsValue}>450</Text>
                <Text style={styles.pointsLabel}>Points</Text>
              </View>
            </View>
          </View>

          <View style={styles.tabContainer}>
            <TouchableOpacity
              style={[styles.tab, tab === 'today' && styles.activeTab]}
              onPress={() => setTab('today')}
            >
              <Text style={[styles.tabText, tab === 'today' && styles.activeTabText]}>Today</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.tab, tab === 'challenges' && styles.activeTab]}
              onPress={() => setTab('challenges')}
            >
              <Text style={[styles.tabText, tab === 'challenges' && styles.activeTabText]}>Challenges</Text>
            </TouchableOpacity>
          </View>

          {tab === 'today' ? (
            <>
              <View style={styles.card}>
                <Text style={styles.cardTitle}>Today's Habits</Text>
                
                <View style={styles.habitItem}>
                  <Text style={styles.habitLabel}>Meat consumption:</Text>
                  <View style={styles.cardInput}>
                    <Picker
                      selectedValue={meat}
                      onValueChange={setMeat}
                      style={styles.picker}
                      itemStyle={styles.pickerItem}
                    >
                      <Picker.Item label="No meat (Vegetarian/Vegan)" value="none" />
                      <Picker.Item label="Low meat consumption" value="low" />
                      <Picker.Item label="Medium meat consumption" value="medium" />
                      <Picker.Item label="High meat consumption" value="high" />
                    </Picker>
                  </View>
                </View>
                
                <View style={styles.habitItem}>
                  <Text style={styles.habitLabel}>Transport mode:</Text>
                  <View style={styles.cardInput}>
                    <Picker
                      selectedValue={transport}
                      onValueChange={setTransport}
                      style={styles.picker}
                      itemStyle={styles.pickerItem}
                    >
                      <Picker.Item label="Public Transport" value="public" />
                      <Picker.Item label="Car" value="car" />
                      <Picker.Item label="Bike/Walk" value="bike" />
                    </Picker>
                  </View>
                </View>
                
                <TouchableOpacity 
                  style={styles.saveButton}
                  onPress={handleSave}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <ActivityIndicator color="white" size="small" />
                  ) : (
                    <Text style={styles.saveButtonText}>Save Today's Habits</Text>
                  )}
                </TouchableOpacity>
              </View>
              
              <View style={styles.card}>
                <View style={styles.impactHeader}>
                  <Text style={styles.cardTitle}>Your Impact</Text>
                  <TouchableOpacity 
                    style={styles.whatIfButton}
                    onPress={() => setShowWhatIf(true)}
                  >
                    <Text style={styles.whatIfButtonText}>What If?</Text>
                  </TouchableOpacity>
                </View>
                
                <View style={styles.impactContainer}>
                  <View style={styles.co2Container}>
                    <Text style={styles.co2Value}>{co2.toFixed(1)}</Text>
                    <Text style={styles.co2Label}>kg CO₂</Text>
                  </View>
                  
                  <View style={styles.percentContainer}>
                    <Text style={styles.percentValue}>{belowAvg}%</Text>
                    <Text style={styles.percentLabel}>below average</Text>
                  </View>
                </View>
                
                <View style={[styles.suggestionBox, { backgroundColor: suggestion.color }]}>
                  <Text style={styles.suggestionIcon}>{suggestion.icon}</Text>
                  <View style={styles.suggestionContent}>
                    <Text style={styles.suggestionTitle}>{suggestion.title}</Text>
                    <Text style={styles.suggestionDesc}>{suggestion.desc}</Text>
                    <Text style={styles.suggestionCo2}>{suggestion.co2}</Text>
                  </View>
                </View>
              </View>
            </>
          ) : (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Eco Challenges</Text>
              <Text style={styles.challengesDesc}>Complete challenges to earn points and badges</Text>
              
              {challenges.map((challenge, index) => (
                <View key={index} style={styles.challengeItem}>
                  <View style={styles.challengeHeader}>
                    <Text style={styles.challengeTitle}>{challenge.title}</Text>
                    <View style={[
                      styles.difficultyBadge, 
                      { backgroundColor: 
                        challenge.difficulty === 'easy' ? theme.colors.success :
                        challenge.difficulty === 'medium' ? theme.colors.warning :
                        theme.colors.error
                      }
                    ]}>
                      <Text style={styles.difficultyText}>{challenge.difficulty}</Text>
                    </View>
                  </View>
                  
                  <Text style={styles.challengeDesc}>{challenge.desc}</Text>
                  
                  <View style={styles.challengeFooter}>
                    <Text style={styles.pointsText}>{challenge.points} points</Text>
                    
                    {acceptedChallenges.includes(index) ? (
                      <View style={styles.acceptedBadge}>
                        <Ionicons name="checkmark" size={16} color="white" />
                        <Text style={styles.acceptedText}>Accepted</Text>
                      </View>
                    ) : (
                      <TouchableOpacity 
                        style={styles.acceptButton}
                        onPress={() => handleAccept(index)}
                      >
                        <Text style={styles.acceptButtonText}>Accept</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
        {renderWhatIfModal()}
      </Animated.View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  scrollView: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? 24 : 16,
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  userInfo: {
    alignItems: 'center',
  },
  userPoints: {
    backgroundColor: theme.colors.primary,
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  pointsValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  pointsLabel: {
    fontSize: 12,
    color: 'white',
    opacity: 0.8,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background,
    borderRadius: 12,
    marginBottom: 24,
    padding: 4,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 10,
  },
  activeTab: {
    backgroundColor: 'white',
    ...theme.shadows.small,
  },
  tabText: {
    fontWeight: '600',
    color: theme.colors.textSecondary,
    fontSize: 15,
  },
  activeTabText: {
    color: theme.colors.primary,
    fontWeight: '700',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    ...theme.shadows.medium,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 16,
  },
  habitItem: {
    marginBottom: 20,
  },
  habitLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 8,
  },
  cardInput: {
    backgroundColor: theme.colors.background,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  picker: {
    width: '100%',
    ...Platform.select({
      android: {
        color: theme.colors.text,
        backgroundColor: 'transparent',
      },
    }),
  },
  pickerItem: {
    ...Platform.select({
      ios: {
        fontSize: 16,
        color: theme.colors.text,
      },
    }),
  },
  saveButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 16,
    ...theme.shadows.small,
  },
  saveButtonText: {
    color: 'white',
    fontWeight: '700',
    fontSize: 16,
  },
  impactHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  whatIfButton: {
    backgroundColor: theme.colors.secondaryLight,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  whatIfButtonText: {
    color: theme.colors.secondary,
    fontWeight: '600',
    fontSize: 14,
  },
  impactContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 24,
  },
  co2Container: {
    alignItems: 'center',
  },
  co2Value: {
    fontSize: 36,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  co2Label: {
    fontSize: 16,
    color: theme.colors.textSecondary,
  },
  percentContainer: {
    alignItems: 'center',
  },
  percentValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: theme.colors.success,
  },
  percentLabel: {
    fontSize: 16,
    color: theme.colors.textSecondary,
  },
  suggestionBox: {
    flexDirection: 'row',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
  },
  suggestionIcon: {
    fontSize: 32,
    marginRight: 16,
  },
  suggestionContent: {
    flex: 1,
  },
  suggestionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 4,
  },
  suggestionDesc: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: 4,
  },
  suggestionCo2: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.success,
  },
  challengesDesc: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: 20,
  },
  challengeItem: {
    backgroundColor: theme.colors.background,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  challengeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  challengeTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.text,
  },
  difficultyBadge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  difficultyText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'white',
  },
  challengeDesc: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: 16,
  },
  challengeFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pointsText: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  acceptButton: {
    backgroundColor: theme.colors.primary,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  acceptButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
  },
  acceptedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.success,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  acceptedText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 14,
    marginLeft: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  modalScroll: {
    maxHeight: '100%',
  },
  scenarioLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 8,
    marginTop: 16,
  },
  resultsCard: {
    backgroundColor: theme.colors.background,
    borderRadius: 16,
    padding: 16,
    marginVertical: 24,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  resultsTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 16,
    textAlign: 'center',
  },
  resultsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  resultsColumn: {
    alignItems: 'center',
  },
  resultsLabel: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: 4,
  },
  resultsValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  savingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  savingsText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.success,
    marginLeft: 8,
    textAlign: 'center',
  },
  impactVisual: {
    alignItems: 'center',
  },
  impactBarContainer: {
    height: 20,
    width: '100%',
    backgroundColor: theme.colors.border,
    borderRadius: 10,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 8,
  },
  impactBar: {
    height: '100%',
    position: 'absolute',
    left: 0,
    top: 0,
  },
  impactText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  applyButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 24,
    ...theme.shadows.small,
  },
  applyButtonText: {
    color: 'white',
    fontWeight: '700',
    fontSize: 16,
  },
});

export default HabitTrackerScreen;
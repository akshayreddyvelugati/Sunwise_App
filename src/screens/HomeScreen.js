import React, { useContext } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  Dimensions,
  SafeAreaView,
  Platform 
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { theme } from '../theme';
import { AuthContext } from '../context/AuthContext';

const { width } = Dimensions.get('window');
const isSmallDevice = width < 375;

const HomeScreen = ({ navigation }) => {
  const { userName } = useContext(AuthContext);
  console.log('HomeScreen - userName from context:', userName);
  
  // Get current date in readable format
  const getCurrentDate = () => {
    const options = { weekday: 'long', month: 'long', day: 'numeric' };
    return new Date().toLocaleDateString('en-US', options);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView 
        style={styles.container} 
        contentContainerStyle={{ paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Welcome Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.welcomeTitle}>
              Hello{userName ? `, ${userName}` : '!'}
            </Text>
            <Text style={styles.dateText}>{getCurrentDate()}</Text>
          </View>
        </View>

        {/* SolarScope Card */}
        <View style={styles.featureCard}>
          <View style={styles.featureHeader}>
            <View style={styles.iconContainer}>
              <Ionicons name="sunny" size={24} color={theme.colors.primary} />
            </View>
            <Text style={styles.featureTitle}>SolarScope</Text>
          </View>
          <Text style={styles.featureDesc}>
            Estimate your solar potential and savings
          </Text>
          <TouchableOpacity 
            style={styles.featureBtn} 
            onPress={() => navigation.navigate('SolarScope')}
          >
            <Text style={styles.featureBtnText}>Calculate</Text>
            <Ionicons name="arrow-forward" size={18} color="white" style={{marginLeft: 6}} />
          </TouchableOpacity>
        </View>

        {/* Habit Tracker Card */}
        <View style={styles.featureCard}>
          <View style={styles.featureHeader}>
            <View style={styles.iconContainer}>
              <MaterialCommunityIcons name="leaf" size={24} color={theme.colors.primary} />
            </View>
            <Text style={styles.featureTitle}>GreenGuard Habit Tracker</Text>
          </View>
          <Text style={styles.featureDesc}>
            Track your sustainable habits and see your impact
          </Text>
          <TouchableOpacity 
            style={styles.featureBtn} 
            onPress={() => navigation.navigate('HabitTracker')}
          >
            <Text style={styles.featureBtnText}>Log today</Text>
            <Ionicons name="arrow-forward" size={18} color="white" style={{marginLeft: 6}} />
          </TouchableOpacity>
        </View>
        
        {/* "Did You Know" Card */}
        <View style={styles.didYouKnowCard}>
          <View style={styles.didYouKnowHeader}>
            <View style={styles.infoIconContainer}>
              <Ionicons name="bulb-outline" size={20} color={theme.colors.warning} />
            </View>
            <Text style={styles.didYouKnowTitle}>Did You Know?</Text>
          </View>
          <Text style={styles.didYouKnowText}>
            A typical home solar panel system can eliminate three to four tons of carbon emissions each year.
          </Text>
        </View>
      </ScrollView>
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
    paddingTop: Platform.OS === 'android' ? 24 : 16,
    paddingHorizontal: 20,
  },
  header: {
    paddingVertical: 24,
  },
  welcomeTitle: { 
    fontSize: 28, 
    fontWeight: 'bold', 
    color: theme.colors.primary, 
    marginBottom: 12,
  },
  dateText: {
    fontSize: 16,
    color: theme.colors.textSecondary,
  },
  featureCard: { 
    backgroundColor: 'white',
    borderRadius: 20, 
    padding: 24, 
    marginBottom: 24,
    ...theme.shadows.medium,
  },
  featureHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  featureTitle: { 
    fontSize: 20, 
    fontWeight: '700', 
    color: theme.colors.text, 
  },
  featureDesc: { 
    color: theme.colors.textSecondary, 
    fontSize: 16, 
    marginTop: 12,
    marginBottom: 24,
    lineHeight: 22,
  },
  featureBtn: { 
    backgroundColor: theme.colors.primary, 
    borderRadius: 12, 
    paddingHorizontal: 20, 
    paddingVertical: 14, 
    alignSelf: 'flex-end',
    flexDirection: 'row',
    alignItems: 'center',
    ...theme.shadows.small,
  },
  featureBtnText: { 
    color: 'white', 
    fontWeight: '600', 
    fontSize: 16,
  },
  didYouKnowCard: {
    backgroundColor: theme.colors.warningLight,
    padding: 24,
    borderRadius: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.2)',
    ...theme.shadows.small,
  },
  didYouKnowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  infoIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  didYouKnowTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.warning,
  },
  didYouKnowText: {
    fontSize: 15,
    lineHeight: 22,
    color: theme.colors.text,
  },
});

export default HomeScreen; 
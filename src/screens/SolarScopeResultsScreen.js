import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Share,
  Image,
  Platform
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { theme } from '../theme';

const SolarScopeResultsScreen = ({ route, navigation }) => {
  const { estimation } = route.params;
  
  // Format numbers for display
  const formatNumber = (num, decimals = 0) => {
    return num ? Number(num).toLocaleString('en-IN', {
      maximumFractionDigits: decimals,
      minimumFractionDigits: decimals
    }) : '0';
  };
  
  // Format currency (INR)
  const formatCurrency = (amount) => {
    return `₹${formatNumber(amount, 0)}`;
  };
  
  // Share results
  const handleShare = async () => {
    try {
      await Share.share({
        message: `My Solar Potential Results:
        
Location: ${estimation.address}
System Size: ${formatNumber(estimation.system_capacity_kw, 2)} kW
Annual Generation: ${formatNumber(estimation.estimated_kwh_per_year, 0)} kWh
Annual Savings: ${formatCurrency(estimation.cost_savings_per_year)}
CO2 Reduction: ${formatNumber(estimation.co2_saved_kg, 0)} kg/year
Estimated Cost: ${formatCurrency(estimation.estimated_installation_cost_inr)}
Payback Period: ${formatNumber(estimation.payback_period_years, 1)} years

Generated with SunWise App`
      });
    } catch (error) {
      console.error('Error sharing results:', error);
    }
  };
  
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView 
        style={styles.container} 
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <TouchableOpacity 
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="arrow-back" size={24} color={theme.colors.primary} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Your Solar Potential</Text>
          </View>
          <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
            <Ionicons name="share-outline" size={22} color={theme.colors.primary} />
          </TouchableOpacity>
        </View>
        
        {/* Summary Card */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryHeader}>
            <View style={styles.locationContainer}>
              <Ionicons name="location" size={18} color={theme.colors.primary} style={styles.locationIcon} />
              <Text style={styles.locationText} numberOfLines={2}>{estimation.address}</Text>
            </View>
          </View>
          
          <View style={styles.divider} />
          
          <View style={styles.summaryContent}>
            <View style={styles.summaryItem}>
              <View style={styles.iconContainer}>
                <Ionicons name="flash" size={20} color={theme.colors.primary} />
              </View>
              <View style={styles.summaryItemContent}>
                <Text style={styles.summaryLabel}>System Size</Text>
                <Text style={styles.summaryValue}>{formatNumber(estimation.system_capacity_kw, 2)} kW</Text>
              </View>
            </View>
            
            <View style={styles.summaryItem}>
              <View style={styles.iconContainer}>
                <MaterialCommunityIcons name="solar-power" size={20} color={theme.colors.primary} />
              </View>
              <View style={styles.summaryItemContent}>
                <Text style={styles.summaryLabel}>Annual Generation</Text>
                <Text style={styles.summaryValue}>{formatNumber(estimation.estimated_kwh_per_year, 0)} kWh</Text>
              </View>
            </View>
            
            <View style={styles.summaryItem}>
              <View style={styles.iconContainer}>
                <Ionicons name="leaf" size={20} color={theme.colors.primary} />
              </View>
              <View style={styles.summaryItemContent}>
                <Text style={styles.summaryLabel}>CO₂ Reduction</Text>
                <Text style={styles.summaryValue}>{formatNumber(estimation.co2_saved_kg, 0)} kg/year</Text>
              </View>
            </View>
          </View>
        </View>
        
        {/* Financial Benefits Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Financial Benefits</Text>
          
          <View style={styles.financialItem}>
            <View style={styles.financialIconContainer}>
              <Ionicons name="cash-outline" size={24} color="white" />
            </View>
            <View style={styles.financialContent}>
              <Text style={styles.financialLabel}>Annual Savings</Text>
              <Text style={styles.financialValue}>{formatCurrency(estimation.cost_savings_per_year)}</Text>
            </View>
          </View>
          
          <View style={styles.financialItem}>
            <View style={[styles.financialIconContainer, { backgroundColor: theme.colors.secondary }]}>
              <Ionicons name="wallet-outline" size={24} color="white" />
            </View>
            <View style={styles.financialContent}>
              <Text style={styles.financialLabel}>Estimated Installation Cost</Text>
              <Text style={styles.financialValue}>{formatCurrency(estimation.estimated_installation_cost_inr)}</Text>
            </View>
          </View>
          
          <View style={styles.financialItem}>
            <View style={[styles.financialIconContainer, { backgroundColor: theme.colors.info }]}>
              <Ionicons name="time-outline" size={24} color="white" />
            </View>
            <View style={styles.financialContent}>
              <Text style={styles.financialLabel}>Payback Period</Text>
              <Text style={styles.financialValue}>{formatNumber(estimation.payback_period_years, 1)} years</Text>
            </View>
          </View>
        </View>
        
        {/* Environmental Impact Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Environmental Impact</Text>
          
          <View style={styles.impactCard}>
            <View style={styles.impactHeader}>
              <Ionicons name="leaf-outline" size={28} color={theme.colors.primary} />
              <Text style={styles.impactTitle}>CO₂ Emissions Saved</Text>
            </View>
            
            <Text style={styles.impactValue}>
              {formatNumber(estimation.co2_saved_kg, 0)} kg <Text style={styles.impactUnit}>per year</Text>
            </Text>
            
            <View style={styles.impactEquivalent}>
              <Text style={styles.impactEquivalentText}>
                Equivalent to planting approximately {formatNumber(estimation.co2_saved_kg / 21, 0)} trees
              </Text>
            </View>
          </View>
        </View>
        
        {/* Next Steps Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Next Steps</Text>
          
          <View style={styles.stepItem}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>1</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Verify Your Roof</Text>
              <Text style={styles.stepDescription}>
                Confirm your roof's condition, orientation, and shading to ensure accurate estimates.
              </Text>
            </View>
          </View>
          
          <View style={styles.stepItem}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>2</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Get Multiple Quotes</Text>
              <Text style={styles.stepDescription}>
                Contact several certified solar installers to compare prices, equipment, and warranties.
              </Text>
            </View>
          </View>
          
          <View style={styles.stepItem}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>3</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Check Local Incentives</Text>
              <Text style={styles.stepDescription}>
                Research government subsidies, tax benefits, and net metering policies in your area.
              </Text>
            </View>
          </View>
        </View>
        
        <TouchableOpacity 
          style={styles.recalculateButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="calculator-outline" size={20} color="white" style={{marginRight: 8}} />
          <Text style={styles.recalculateButtonText}>Recalculate</Text>
        </TouchableOpacity>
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
  },
  contentContainer: {
    padding: 20,
    paddingTop: Platform.OS === 'android' ? 24 : 16,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: 'white',
    ...theme.shadows.small,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginLeft: 16,
  },
  shareButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: 'white',
    ...theme.shadows.small,
  },
  summaryCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    ...theme.shadows.medium,
  },
  summaryHeader: {
    marginBottom: 16,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationIcon: {
    marginRight: 8,
  },
  locationText: {
    fontSize: 16,
    color: theme.colors.text,
    flex: 1,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.border,
    marginBottom: 16,
  },
  summaryContent: {
    gap: 16,
  },
  summaryItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  summaryItemContent: {
    flex: 1,
  },
  summaryLabel: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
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
    marginBottom: 20,
  },
  financialItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  financialIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  financialContent: {
    flex: 1,
  },
  financialLabel: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    marginBottom: 4,
  },
  financialValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  impactCard: {
    backgroundColor: theme.colors.primaryLight,
    borderRadius: 16,
    padding: 20,
  },
  impactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  impactTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.primary,
    marginLeft: 12,
  },
  impactValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 8,
  },
  impactUnit: {
    fontSize: 16,
    fontWeight: 'normal',
    color: theme.colors.textSecondary,
  },
  impactEquivalent: {
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    borderRadius: 12,
    padding: 12,
  },
  impactEquivalentText: {
    fontSize: 14,
    color: theme.colors.text,
    textAlign: 'center',
  },
  stepItem: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    marginTop: 4,
  },
  stepNumberText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 4,
  },
  stepDescription: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    lineHeight: 20,
  },
  recalculateButton: {
    backgroundColor: theme.colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    ...theme.shadows.small,
  },
  recalculateButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default SolarScopeResultsScreen;
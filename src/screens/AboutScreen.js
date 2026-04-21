import React from 'react';
import { View, Text, StyleSheet, ScrollView, Platform, Linking, SafeAreaView } from 'react-native';
import { theme } from '../theme';

const AboutScreen = ({ navigation }) => {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
        <View style={styles.header}>
          <Text style={styles.title}>Welcome to SunWise</Text>
          <Text style={styles.subtitle}>Your journey to a sustainable future starts here!</Text>
        </View>

        {/* About Card */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>About SunWise</Text>
          <Text style={styles.description}>
            SunWise is your ultimate companion for sustainable living. We're here to empower you to reduce your carbon footprint, save on energy costs, and embrace eco-friendly choices effortlessly. With SunWise, you're not just making a difference—you're shaping a greener tomorrow.
          </Text>
          
          <Text style={styles.featuresTitle}>Key Features:</Text>
          
          <View style={styles.featureItem}>
            <Text style={styles.featureEmoji}>🌞</Text>
            <Text style={styles.featureText}>
              <Text style={styles.featureBold}>SolarScope:</Text> Discover your home's solar potential and estimate savings
            </Text>
          </View>
          
          <View style={styles.featureItem}>
            <Text style={styles.featureEmoji}>🌱</Text>
            <Text style={styles.featureText}>
              <Text style={styles.featureBold}>Habit Tracker:</Text> Track eco-friendly habits and see your environmental impact
            </Text>
          </View>
          
          <View style={styles.featureItem}>
            <Text style={styles.featureEmoji}>📊</Text>
            <Text style={styles.featureText}>
              <Text style={styles.featureBold}>Personalized Insights:</Text> Get tailored tips to live sustainably
            </Text>
          </View>
          
          <View style={styles.featureItem}>
            <Text style={styles.featureEmoji}>🎨</Text>
            <Text style={styles.featureText}>
              <Text style={styles.featureBold}>Sleek Design:</Text> Enjoy a modern, intuitive mobile-first experience
            </Text>
          </View>
          
          <Text style={styles.closingText}>
            Join our community and let's build a cleaner, greener world together!
          </Text>
        </View>

        {/* Privacy Policy Card */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Privacy Policy</Text>
          <Text style={styles.sectionText}>
            Your privacy is our priority. At SunWise, your data is securely stored and never shared with third parties without your explicit consent. We use industry-standard encryption to keep your information safe.
          </Text>
        </View>

        {/* Terms of Service Card */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Terms of Service</Text>
          <Text style={styles.sectionText}>
            By using SunWise, you agree to our terms of service, which outline the responsible use of our app and its features.
          </Text>
        </View>

        {/* Support Card */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Help & Support</Text>
          <Text style={styles.sectionText}>
            Need assistance? Our team is here for you! Reach out at{' '}
            <Text style={styles.linkText} onPress={() => Linking.openURL('mailto:support@sunwise.com')}>
              support@sunwise.com
            </Text>{' '}
            or contact us for FAQs and resources.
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
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 40,
    paddingTop: Platform.OS === 'android' ? 24 : 16,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: theme.colors.primary,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginTop: 8,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    ...theme.shadows.medium,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.primary,
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    color: theme.colors.text,
    lineHeight: 24,
    marginBottom: 16,
  },
  featuresTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 12,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  featureEmoji: {
    fontSize: 18,
    marginRight: 12,
    marginTop: 2,
  },
  featureText: {
    flex: 1,
    fontSize: 15,
    color: theme.colors.textSecondary,
    lineHeight: 22,
  },
  featureBold: {
    fontWeight: '600',
    color: theme.colors.text,
  },
  closingText: {
    fontSize: 16,
    color: theme.colors.text,
    lineHeight: 24,
    marginTop: 8,
    fontStyle: 'italic',
  },
  sectionText: {
    fontSize: 15,
    color: theme.colors.textSecondary,
    lineHeight: 22,
  },
  linkText: {
    color: theme.colors.primary,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});

export default AboutScreen;
import React from 'react';
import {
  StyleSheet,
  ImageBackground,
  ScrollView,
  View,
  Text,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { CaptainIcon } from '../components/icons/CaptainIcon';
import { BookIcon } from '../components/icons/BookIcon';
import { IdCardIcon } from '../components/icons/IdCardIcon';
import { TicketIcon } from '../components/icons/TicketIcon';
import { PlaneIcon } from '../components/icons/PlaneIcon';
import { WeatherIcon } from '../components/icons/WeatherIcon';
import { LicenseIcon } from '../components/icons/LicenseIcon';

export default function RulesScreen() {
  const navigation = useNavigation();

  return (
    <ImageBackground
      source={require('@assets/images/bg.png')}
      style={styles.background}
      resizeMode="cover"
    >
      <SafeAreaProvider>
        <SafeAreaView style={styles.safeContainer}>
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.backBtn}
              activeOpacity={0.8}
            >
              <Text style={styles.backText}>{'◀'} Back</Text>
            </TouchableOpacity>
          </View>

          <ScrollView 
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.rulesContainer}>
              <View style={styles.rulesSection}>
                <View style={styles.hat}>
                  <CaptainIcon />
                </View>
                <View style={styles.idCard}>
                  <IdCardIcon />
                </View>
                <View style={styles.ticket}>
                  <TicketIcon />
                </View>
                
                <Text style={styles.sectionTitle}>PILOT'S MISSION</Text>
                <View style={styles.storyContainer}>
                  <Text style={styles.storyText}>
                    Welcome, Captain! You are the pilot in command of a commercial aircraft, responsible for safely transporting passengers to their destinations. Your mission is to navigate through challenging skies while maintaining the highest standards of flight safety.
                  </Text>
                  <Text style={styles.storyText}>
                    Every flight presents unique challenges - from unpredictable weather conditions to flocks of birds crossing your flight path. Your passengers trust you with their safety, and your performance directly impacts their experience and your professional reputation.
                  </Text>
                  <Text style={styles.storyText}>
                    Master the art of precision flying, make split-second decisions, and prove yourself as an elite pilot. Each successful flight brings you closer to becoming a legendary aviator!
                  </Text>
                </View>
              </View>

              <View style={styles.rulesSection}>
                <View style={styles.plane}>
                  <PlaneIcon />
                </View>
                <View style={styles.weather}>
                  <WeatherIcon />
                </View>

                <Text style={styles.sectionTitle}>MAIN RULES</Text>
                
                <View style={styles.ruleItem}>
                  <Text style={styles.ruleNumber}>1</Text>
                  <View style={styles.ruleContent}>
                    <Text style={styles.ruleTitle}>Control Your Aircraft</Text>
                    <Text style={styles.ruleDescription}>
                      Use the UP and DOWN buttons to control your plane's vertical position. Navigate smoothly through the sky to avoid obstacles.
                    </Text>
                  </View>
                </View>

                <View style={styles.ruleItem}>
                  <Text style={styles.ruleNumber}>2</Text>
                  <View style={styles.ruleContent}>
                    <Text style={styles.ruleTitle}>Avoid Bird Collisions</Text>
                    <Text style={styles.ruleDescription}>
                      Birds will approach from the right side of the screen. Avoid colliding with them at all costs - each collision reduces your passenger rating and compromises flight safety.
                    </Text>
                  </View>
                </View>

                <View style={styles.ruleItem}>
                  <Text style={styles.ruleNumber}>3</Text>
                  <View style={styles.ruleContent}>
                    <Text style={styles.ruleTitle}>Monitor Weather Conditions</Text>
                    <Text style={styles.ruleDescription}>
                      Weather affects visibility and obstacle frequency. Stormy conditions bring more clouds and require extra caution. Check weather forecasts before each flight.
                    </Text>
                  </View>
                </View>

                <View style={styles.ruleItem}>
                  <Text style={styles.ruleNumber}>4</Text>
                  <View style={styles.ruleContent}>
                    <Text style={styles.ruleTitle}>Complete Flight Duration</Text>
                    <Text style={styles.ruleDescription}>
                      Each flight has a specific duration based on the route. Complete the entire flight time while maintaining safety standards to earn your passenger rating.
                    </Text>
                  </View>
                </View>

                <View style={styles.ruleItem}>
                  <Text style={styles.ruleNumber}>5</Text>
                  <View style={styles.ruleContent}>
                    <Text style={styles.ruleTitle}>Passenger Rating System</Text>
                    <Text style={styles.ruleDescription}>
                      Your performance is rated from 0.0 to 5.0 stars. A perfect flight with zero bird collisions earns the maximum 5.0 rating. Each collision reduces your rating by 0.5 points.
                    </Text>
                  </View>
                </View>
              </View>

              {/* Tips Section */}
              <View style={styles.rulesSection}>
                <View style={styles.book}>
                  <BookIcon />
                </View>
                <View style={styles.license}>
                  <LicenseIcon />
                </View>
                <Text style={styles.sectionTitle}>PROFESSIONAL TIPS</Text>
                
                <View style={styles.tipItem}>
                  <Text style={styles.tipBullet}>•</Text>
                  <Text style={styles.tipText}>
                    Maintain smooth, controlled movements. Sudden jerky motions make it harder to avoid obstacles and can startle passengers.
                  </Text>
                </View>

                <View style={styles.tipItem}>
                  <Text style={styles.tipBullet}>•</Text>
                  <Text style={styles.tipText}>
                    Anticipate bird movements. Watch for patterns and plan your route accordingly to minimize collision risks.
                  </Text>
                </View>

                <View style={styles.tipItem}>
                  <Text style={styles.tipBullet}>•</Text>
                  <Text style={styles.tipText}>
                    Study weather conditions before takeoff. Stormy weather requires heightened awareness and slower, more deliberate navigation.
                  </Text>
                </View>

                <View style={styles.tipItem}>
                  <Text style={styles.tipBullet}>•</Text>
                  <Text style={styles.tipText}>
                    Practice regularly on different routes. Each flight path offers unique challenges that will sharpen your piloting skills.
                  </Text>
                </View>

                <View style={styles.tipItem}>
                  <Text style={styles.tipBullet}>•</Text>
                  <Text style={styles.tipText}>
                    Stay focused throughout the entire flight. Even a moment of distraction can result in a collision that damages your perfect record.
                  </Text>
                </View>

                <View style={styles.tipItem}>
                  <Text style={styles.tipBullet}>•</Text>
                  <Text style={styles.tipText}>
                    Aim for perfection. A flawless flight with zero collisions demonstrates true piloting excellence and earns the respect of your passengers.
                  </Text>
                </View>
              </View>
            </View>
          </ScrollView>
        </SafeAreaView>
      </SafeAreaProvider>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    justifyContent: 'flex-start',
  },
  background: {
    flex: 1,
    width: '100%',
    backgroundColor: 'rgba(235, 31, 72, 1)',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  backBtn: {
    padding: 8,
  },
  backText: {
    fontSize: 16,
    color: 'rgb(48, 48, 48)',
    fontWeight: '700',
    fontFamily: 'Montserrat',
  },
  rulesContainer: {
    marginTop: 20,
    gap: 24,
  },
  hat: {
    position: 'absolute',
    top: -30,
    right: -10,
    transform: [{ rotate: '15deg' }],
  },
  idCard: {
    position: 'absolute',
    top: 200,
    left: 10,
    transform: [{ rotate: '8deg' }],
  },
  book: {
    position: 'absolute',
    top: 140,
    right: 20,
    transform: [{ rotate: '15deg' }],
  },
  license: {
    position: 'absolute',
    bottom: -40,
    left: 0,
    transform: [{ rotate: '-10deg' }],
  },
  ticket: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    transform: [{ rotate: '-10deg' }],
  },
  plane: {
    position: 'absolute',
    top: 80,
    left: -10,
    transform: [{ rotate: '-8deg' }],
  },
  weather: {
    position: 'absolute',
    top: 350,
    right: 10,
    transform: [{ rotate: '12deg' }],
  },
  rulesSection: {
    position: 'relative',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(48, 48, 48, 0.1)',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: 'rgba(48, 48, 48, 1)',
    fontFamily: 'Montserrat',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginBottom: 16,
  },
  storyContainer: {
    marginTop: 8,
  },
  storyText: {
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(48, 48, 48, 0.9)',
    fontFamily: 'Montserrat',
    lineHeight: 22,
    marginBottom: 12,
    textAlign: 'left',
  },
  ruleItem: {
    flexDirection: 'row',
    marginBottom: 20,
    alignItems: 'flex-start',
  },
  ruleNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(235, 31, 72, 1)',
    color: 'rgba(255, 255, 255, 1)',
    fontSize: 16,
    fontWeight: '800',
    fontFamily: 'Montserrat',
    textAlign: 'center',
    lineHeight: 32,
    marginRight: 12,
    flexShrink: 0,
  },
  ruleContent: {
    flex: 1,
  },
  ruleTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: 'rgba(48, 48, 48, 1)',
    fontFamily: 'Montserrat',
    marginBottom: 6,
  },
  ruleDescription: {
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(48, 48, 48, 0.8)',
    fontFamily: 'Montserrat',
    lineHeight: 20,
  },
  tipItem: {
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'flex-start',
  },
  tipBullet: {
    fontSize: 16,
    fontWeight: '700',
    color: 'rgba(235, 31, 72, 1)',
    fontFamily: 'Montserrat',
    marginRight: 10,
    marginTop: 2,
  },
  tipText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(48, 48, 48, 0.8)',
    fontFamily: 'Montserrat',
    lineHeight: 20,
  },
});

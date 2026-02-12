import React, { useState } from 'react';
import {
  StyleSheet,
  ImageBackground,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import HeaderComponent from '../components/HeaderComponent';
import { PilotPhotoIcon } from '../components/icons/PilotPhotoIcon';

type FlightResult = {
  flightId: number;
  flightTitle: string;
  from: string;
  to: string;
  level: number;
  birdHits: number;
  rating: number;
  date: string;
};

const USER_NAME_KEY = '@user_name';

export default function StatusScreen() {
  const navigation = useNavigation();
  const [flightResults, setFlightResults] = useState<FlightResult[]>([]);
  const [averageRating, setAverageRating] = useState<number>(0);
  const [pilotName, setPilotName] = useState<string>('Captain Pilot');

  useFocusEffect(
    React.useCallback(() => {
      loadFlightResults();
      loadPilotName();
    }, [])
  );

  const loadPilotName = async () => {
    try {
      const userName = await AsyncStorage.getItem(USER_NAME_KEY);
      if (userName && userName.trim()) {
        // Format as "Captain [Name]" if not already prefixed
        const formattedName = userName.trim().startsWith('Captain') 
          ? userName.trim() 
          : `Captain ${userName.trim()}`;
        setPilotName(formattedName);
      } else {
        // Default fallback
        setPilotName('Captain Pilot');
      }
    } catch (error) {
      console.error('Error loading pilot name:', error);
      setPilotName('Captain Pilot');
    }
  };

  const loadFlightResults = async () => {
    try {
      const results = await AsyncStorage.getItem('flightResults');
      if (results) {
        const parsedResults = JSON.parse(results) as FlightResult[];
        setFlightResults(parsedResults);
        
        if (parsedResults.length > 0) {
          const sum = parsedResults.reduce((acc, result) => acc + result.rating, 0);
          setAverageRating(sum / parsedResults.length);
        }
      }
    } catch (error) {
      console.error('Error loading flight results:', error);
    }
  };

  const renderStars = (rating: number) => {
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
    
    return (
      <View style={styles.starsContainer}>
        {Array(fullStars).fill(0).map((_, i) => (
          <Text key={`full-${i}`} style={styles.star}>★</Text>
        ))}
        {hasHalfStar && <Text style={styles.star}>☆</Text>}
        {Array(emptyStars).fill(0).map((_, i) => (
          <Text key={`empty-${i}`} style={[styles.star, styles.emptyStar]}>☆</Text>
        ))}
      </View>
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <ImageBackground
      source={require('@assets/images/bg.png')}
      style={styles.background}
      resizeMode="cover"
    >
      <SafeAreaProvider>
        <SafeAreaView style={styles.safeContainer}>
          <HeaderComponent
            title="Status"
          />

          <ScrollView 
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.ratingSection}>
              <Text style={styles.documentTitle}>Flight ID</Text>
              <View style={styles.pilotDocument}>
                <View style={styles.pilotPhotoContainer}>
                  <PilotPhotoIcon />
                </View>
                <View style={styles.pilotInfo}>
                  <Text style={styles.pilotName}>PILOT NAME</Text>
                  <Text style={styles.pilotNameValue}>{pilotName}</Text>
                  <View style={styles.ratingInfo}>
                    <Text style={styles.ratingLabel}>Rating:</Text>
                    {flightResults.length > 0 ? (
                      <>
                        {renderStars(averageRating)}
                        <Text style={styles.averageRatingText}>
                          {averageRating.toFixed(1)} / 5.0
                        </Text>
                        <Text style={styles.totalFlightsText}>
                          {flightResults.length} flight{flightResults.length !== 1 ? 's' : ''} completed
                        </Text>
                      </>
                    ) : (
                      <Text style={styles.noFlightsText}>No flights completed yet</Text>
                    )}
                  </View>
                </View>
              </View>
            </View>

            <View style={styles.flightLogSection}>
              <Text style={styles.sectionTitle}>FLIGHT LOG</Text>
              {flightResults.length > 0 ? (
                <View style={styles.flightList}>
                  {flightResults.slice().reverse().map((result, index) => (
                    <View key={`${result.flightId}-${result.date}-${index}`} style={styles.flightItem}>
                      <View style={styles.flightHeader}>
                        <Text style={styles.flightTitle}>{result.flightTitle}</Text>
                      </View>
                      <View style={styles.flightRoute}>
                        <Text style={styles.routeText}>{result.from} → {result.to}</Text>
                      </View>
                      <View style={styles.flightDetails}>
                        <View style={styles.detailRow}>
                          <Text style={styles.detailLabel}>Rating:</Text>
                          <View style={styles.ratingRow}>
                            {renderStars(result.rating)}
                            <Text style={styles.detailValue}>{result.rating.toFixed(1)}</Text>
                          </View>
                        </View>
                        <View style={styles.detailRow}>
                          <Text style={styles.detailLabel}>Bird Hits:</Text>
                          <Text style={styles.detailValue}>{result.birdHits}</Text>
                        </View>
                        <View style={styles.detailRow}>
                          <Text style={styles.detailLabel}>Date:</Text>
                          <Text style={styles.detailValue}>{formatDate(result.date)}</Text>
                        </View>
                      </View>
                      <TouchableOpacity
                        style={styles.repeatButton}
                        onPress={() => {
                          (navigation as any).navigate('game', {
                            flightId: result.flightId,
                            level: result.level,
                          });
                        }}
                        activeOpacity={0.8}
                      >
                        <Text style={styles.repeatButtonText}>REPEAT FLIGHT</Text>
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              ) : (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyText}>Complete your first flight to see it here!</Text>
                </View>
              )}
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
  ratingSection: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 12,
    padding: 24,
    marginTop: 20,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: 'rgba(48, 48, 48, 0.2)',
  },
  documentTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: 'rgba(48, 48, 48, 1)',
    fontFamily: 'Montserrat',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginBottom: 20,
    textAlign: 'center',
  },
  pilotDocument: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 20,
  },
  pilotPhotoContainer: {
    width: 100,
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(240, 240, 240, 1)',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: 'rgba(48, 48, 48, 0.3)',
    padding: 8,
  },
  pilotInfo: {
    flex: 1,
    gap: 12,
  },
  pilotName: {
    fontSize: 12,
    fontWeight: '700',
    color: 'rgba(48, 48, 48, 0.6)',
    fontFamily: 'Montserrat',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  pilotNameValue: {
    fontSize: 18,
    fontWeight: '800',
    color: 'rgba(48, 48, 48, 1)',
    fontFamily: 'Montserrat',
    letterSpacing: 0.5,
  },
  ratingInfo: {
    gap: 8,
  },
  ratingLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: 'rgba(48, 48, 48, 0.6)',
    fontFamily: 'Montserrat',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: 'rgba(255, 255, 255, 1)',
    fontFamily: 'Montserrat',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginBottom: 16,
  },
  starsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
  },
  star: {
    fontSize: 24,
    color: 'rgba(255, 193, 7, 1)',
    marginHorizontal: 2,
  },
  emptyStar: {
    color: 'rgba(200, 200, 200, 0.5)',
  },
  averageRatingText: {
    fontSize: 18,
    fontWeight: '800',
    color: 'rgba(48, 48, 48, 1)',
    fontFamily: 'Montserrat',
    marginTop: 4,
  },
  totalFlightsText: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(48, 48, 48, 0.6)',
    fontFamily: 'Montserrat',
    marginTop: 4,
  },
  noFlightsText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(48, 48, 48, 0.5)',
    fontFamily: 'Montserrat',
    fontStyle: 'italic',
  },
  flightLogSection: {
    marginBottom: 20,
  },
  flightList: {
    gap: 16,
  },
  flightItem: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(48, 48, 48, 0.1)',
  },
  flightHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  flightTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: 'rgba(48, 48, 48, 1)',
    fontFamily: 'Montserrat',
    flex: 1,
  },
  flightLevel: {
    fontSize: 12,
    fontWeight: '700',
    color: 'rgba(235, 31, 72, 1)',
    fontFamily: 'Montserrat',
    marginLeft: 8,
  },
  flightRoute: {
    marginBottom: 12,
  },
  routeText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(48, 48, 48, 0.8)',
    fontFamily: 'Montserrat',
  },
  flightDetails: {
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(48, 48, 48, 0.1)',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(48, 48, 48, 0.7)',
    fontFamily: 'Montserrat',
    textTransform: 'uppercase',
  },
  detailValue: {
    fontSize: 12,
    fontWeight: '700',
    color: 'rgba(48, 48, 48, 1)',
    fontFamily: 'Montserrat',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  emptyState: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(48, 48, 48, 0.5)',
    fontFamily: 'Montserrat',
    fontStyle: 'italic',
    textAlign: 'center',
  },
  repeatButton: {
    marginTop: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: 'rgba(235, 31, 72, 1)',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  repeatButtonText: {
    fontSize: 12,
    fontWeight: '800',
    color: 'rgba(255, 255, 255, 1)',
    fontFamily: 'Montserrat',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
});

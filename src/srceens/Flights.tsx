import React, { useState } from 'react';
import {
  StyleSheet,
  ImageBackground,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import HeaderComponent from '../components/HeaderComponent';
import { flights } from '../data/flights';

type FlightResult = {
  flightId: number;
  level: number;
};

export default function  FlightsScreen() {
  const navigation = useNavigation();
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedFlight, setSelectedFlight] = useState<{ flightId: number; level: number } | null>(null);
  const [completedFlightIds, setCompletedFlightIds] = useState<Set<number>>(new Set());

  useFocusEffect(
    React.useCallback(() => {
      loadCompletedFlights();
    }, [])
  );

  const loadCompletedFlights = async () => {
    try {
      const results = await AsyncStorage.getItem('flightResults');
      if (results) {
        const parsedResults = JSON.parse(results) as FlightResult[];
        const completedIds = new Set(parsedResults.map(r => r.flightId));
        setCompletedFlightIds(completedIds);
      } else {
        setCompletedFlightIds(new Set());
      }
    } catch (error) {
      console.error('Error loading completed flights:', error);
    }
  };

  const getAvailableFlights = () => {
    const firstTenFlights = flights.slice(0, 10);
    const allFlights = flights;
    const availableFlights = [];
    let nextFlightIndex = 10;
    
    for (let i = 0; i < 10; i++) {
      const originalFlight = firstTenFlights[i];
      if (!completedFlightIds.has(originalFlight.id)) {
        availableFlights.push(originalFlight);
      } else {
        while (nextFlightIndex < allFlights.length) {
          const nextFlight = allFlights[nextFlightIndex];
          if (!completedFlightIds.has(nextFlight.id)) {
            availableFlights.push(nextFlight);
            nextFlightIndex++;
            break;
          }
          nextFlightIndex++;
        }
      }
    }
    
    return availableFlights;
  };

  const availableFlights = getAvailableFlights();

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const handleReadyForTakeoff = (flightId: number, level: number) => {
    setSelectedFlight({ flightId, level });
    setModalVisible(true);
  };

  const handleStartGame = () => {
    setModalVisible(false);
    if (selectedFlight) {
      (navigation as any).navigate('game', { 
        flightId: selectedFlight.flightId, 
        level: selectedFlight.level 
      });
    }
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    setSelectedFlight(null);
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
            title="Today flights"
            showRulesBtn={true}
            onRulesPress={() => navigation.navigate('rules' as never)}
          />
          <ScrollView 
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.documentContainer}>
              <View style={styles.documentHeader}>
                <Text style={styles.requestText}>By request to the pilot of the aircraft</Text>
              </View>

              <View style={styles.flightsList}>
                {availableFlights.length > 0 ? (
                  availableFlights.map((flight, index) => {
                    const levelNumber = index + 1;
                    
                    return (
                      <View key={`${flight.id}-${index}`} style={styles.flightItem}>
                        <View style={styles.flightHeader}>
                          <Text style={styles.flightNumber}>{flight.title}</Text>
                        </View>
                    
                    <View style={styles.flightDetails}>
                      <View style={styles.routeSection}>
                        <View style={styles.routeItem}>
                          <Text style={styles.routeCode}>{flight.from}</Text>
                          <Text style={styles.routeCity}>{flight.airportFromTitle}</Text>
                          <Text style={styles.routeTime}>{flight.fromTime}</Text>
                        </View>
                        
                        <View style={styles.arrowContainer}>
                          <Text style={styles.arrow}>→</Text>
                        </View>
                        
                        <View style={styles.routeItem}>
                          <Text style={styles.routeCode}>{flight.to}</Text>
                          <Text style={styles.routeCity}>{flight.airportToTitle}</Text>
                          <Text style={styles.routeTime}>{flight.toTime}</Text>
                        </View>
                      </View>

                      <View style={styles.infoSection}>
                        <View style={styles.infoRow}>
                          <Text style={styles.infoLabel}>Duration:</Text>
                          <Text style={styles.infoValue}>
                            {flight.durationMinutes ? formatDuration(flight.durationMinutes) : 'N/A'}
                          </Text>
                        </View>
                        <View style={styles.infoRow}>
                          <Text style={styles.infoLabel}>Passengers:</Text>
                          <Text style={styles.infoValue}>{flight.passengers}</Text>
                        </View>
                        <View style={styles.infoRow}>
                          <Text style={styles.infoLabel}>Crew:</Text>
                          <Text style={styles.infoValue}>{flight.stewardesses} stewardesses</Text>
                        </View>
                        <View style={styles.infoRow}>
                          <Text style={styles.infoLabel}>Difficulty:</Text>
                          <Text style={[
                            styles.infoValue,
                            flight.difficulty === 'easy' && styles.difficultyEasy,
                            flight.difficulty === 'medium' && styles.difficultyMedium,
                            flight.difficulty === 'hard' && styles.difficultyHard,
                          ]}>
                            {flight.difficulty?.toUpperCase() || 'N/A'}
                          </Text>
                        </View>
                        <View style={styles.infoRow}>
                          <Text style={styles.infoLabel}>Weather:</Text>
                          <Text style={styles.infoValue}>{flight.weather || 'N/A'}</Text>
                        </View>
                      </View>

                      <TouchableOpacity
                        style={styles.takeoffButton}
                        onPress={() => handleReadyForTakeoff(flight.id, levelNumber)}
                        activeOpacity={0.8}
                      >
                        <Text style={styles.takeoffButtonText}>READY FOR TAKEOFF</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                    );
                  })
                ) : (
                  <View style={styles.emptyState}>
                    <Text style={styles.emptyText}>All flights completed! Check your flight log in Status.</Text>
                  </View>
                )}
              </View>
            </View>
          </ScrollView>

          <Modal
            visible={modalVisible}
            transparent={true}
            animationType="fade"
            onRequestClose={handleCloseModal}
          >
            <View style={styles.modalOverlay}>
              <View style={styles.modalContent}>
                <Text style={styles.modalTitle}>CONFIRMATION</Text>
                <Text style={styles.modalQuestion}>
                  Is the plane captain really ready?
                </Text>
                <View style={styles.modalButtons}>
                  <TouchableOpacity
                    style={[styles.modalButton, styles.modalButtonCancel]}
                    onPress={handleCloseModal}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.modalButtonCancelText}>CANCEL</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.modalButton, styles.modalButtonStart]}
                    onPress={handleStartGame}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.modalButtonStartText}>START</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>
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
    backgroundColor: 'rgba(235, 31, 72, 1)'
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  documentContainer: {
    marginTop: 20,
  },
  documentHeader: {
    marginBottom: 24,
    alignItems: 'center',
  },
  requestText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(48, 48, 48, 0.8)',
    fontStyle: 'italic',
    letterSpacing: 0.5,
  },
  flightsList: {
    gap: 16,
  },
  flightItem: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: 'rgba(48, 48, 48, 0.2)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  flightHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(48, 48, 48, 0.1)',
  },
  levelNumber: {
    fontSize: 12,
    fontWeight: '700',
    color: 'rgba(235, 31, 72, 1)',
    letterSpacing: 1,
    fontFamily: 'SUSE',
  },
  flightNumber: {
    fontSize: 16,
    fontWeight: '800',
    color: 'rgba(48, 48, 48, 1)',
    letterSpacing: 1,
    fontFamily: 'SUSE',
  },
  flightDetails: {
    gap: 12,
  },
  routeSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  routeItem: {
    flex: 1,
    alignItems: 'center',
  },
  routeCode: {
    fontSize: 24,
    fontWeight: '800',
    color: 'rgba(48, 48, 48, 1)',
    fontFamily: 'SUSE',
    letterSpacing: 2,
    marginBottom: 4,
  },
  routeCity: {
    fontSize: 10,
    fontWeight: '600',
    color: 'rgba(48, 48, 48, 0.7)',
    textAlign: 'center',
    marginBottom: 6,
    lineHeight: 12,
  },
  routeTime: {
    fontSize: 16,
    fontWeight: '700',
    color: 'rgba(48, 48, 48, 1)',
  },
  arrowContainer: {
    paddingHorizontal: 12,
  },
  arrow: {
    fontSize: 20,
    fontWeight: '700',
    color: 'rgba(48, 48, 48, 0.8)',
  },
  infoSection: {
    gap: 6,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(48, 48, 48, 0.1)',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(48, 48, 48, 0.7)',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  infoValue: {
    fontSize: 12,
    fontWeight: '700',
    color: 'rgba(48, 48, 48, 1)',
  },
  difficultyEasy: {
    color: 'rgba(76, 175, 80, 1)',
  },
  difficultyMedium: {
    color: 'rgba(255, 152, 0, 1)',
  },
  difficultyHard: {
    color: 'rgba(244, 67, 54, 1)',
  },
  takeoffButton: {
    marginTop: 16,
    paddingVertical: 14,
    paddingHorizontal: 20,
    backgroundColor: 'rgba(235, 31, 72, 1)',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: 'rgba(48, 48, 48, 1)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 4,
  },
  takeoffButtonText: {
    fontSize: 14,
    fontWeight: '800',
    color: 'rgba(255, 255, 255, 1)',
    fontFamily: 'SUSE',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modalContent: {
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    borderWidth: 3,
    borderColor: 'rgba(48, 48, 48, 1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: 'rgba(48, 48, 48, 1)',
    fontFamily: 'SUSE',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    textAlign: 'center',
    marginBottom: 20,
  },
  modalQuestion: {
    fontSize: 16,
    fontWeight: '600',
    color: 'rgba(48, 48, 48, 0.9)',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 24,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalButtonCancel: {
    backgroundColor: 'rgba(255, 255, 255, 1)',
    borderColor: 'rgba(48, 48, 48, 0.5)',
  },
  modalButtonStart: {
    backgroundColor: 'rgba(235, 31, 72, 1)',
    borderColor: 'rgba(48, 48, 48, 1)',
  },
  modalButtonCancelText: {
    fontSize: 14,
    fontWeight: '800',
    color: 'rgba(48, 48, 48, 1)',
    fontFamily: 'SUSE',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  modalButtonStartText: {
    fontSize: 14,
    fontWeight: '800',
    color: 'rgba(255, 255, 255, 1)',
    fontFamily: 'SUSE',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  emptyState: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
    marginTop: 20,
  },
  emptyText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(48, 48, 48, 0.7)',
    fontFamily: 'SUSE',
    textAlign: 'center',
    fontStyle: 'italic',
  },
});

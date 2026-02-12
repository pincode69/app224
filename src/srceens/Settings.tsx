import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  ImageBackground,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
  Vibration,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import HeaderComponent from '../components/HeaderComponent';

export default function SettingsScreen() {
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [vibrationEnabled, setVibrationEnabled] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const musicSetting = await AsyncStorage.getItem('musicEnabled');
      if (musicSetting !== null) {
        setMusicEnabled(musicSetting === 'true');
      }
      const vibrationSetting = await AsyncStorage.getItem('vibrationEnabled');
      if (vibrationSetting !== null) {
        setVibrationEnabled(vibrationSetting === 'true');
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const saveMusicSetting = async (value: boolean) => {
    try {
      await AsyncStorage.setItem('musicEnabled', value.toString());
      setMusicEnabled(value);
    } catch (error) {
      console.error('Error saving music setting:', error);
    }
  };

  const saveVibrationSetting = async (value: boolean) => {
    try {
      await AsyncStorage.setItem('vibrationEnabled', value.toString());
      setVibrationEnabled(value);
      // Provide haptic feedback when enabling vibration
      if (value) {
        Vibration.vibrate(50);
      }
    } catch (error) {
      console.error('Error saving vibration setting:', error);
    }
  };

  const handleResetFlightLog = () => {
    Alert.alert(
      'Reset Flight Log',
      'Are you sure you want to delete all flight history? This action cannot be undone.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.removeItem('flightResults');
              Alert.alert('Success', 'Flight log has been reset.');
            } catch (error) {
              console.error('Error resetting flight log:', error);
              Alert.alert('Error', 'Failed to reset flight log.');
            }
          },
        },
      ]
    );
  };

  const handleResetAllData = () => {
    Alert.alert(
      'Reset All Data',
      'This will delete all flight history and reset all settings. Are you sure?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Reset All',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.multiRemove(['flightResults', 'musicEnabled', 'vibrationEnabled']);
              setMusicEnabled(true);
              setVibrationEnabled(true);
              Alert.alert('Success', 'All data has been reset.');
            } catch (error) {
              console.error('Error resetting all data:', error);
              Alert.alert('Error', 'Failed to reset data.');
            }
          },
        },
      ]
    );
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
            title="Settings"
          />

          <ScrollView 
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.settingsContainer}>
              {/* Audio Settings */}
              <View style={styles.settingsSection}>
                <Text style={styles.sectionTitle}>AUDIO SETTINGS</Text>
                
                <View style={styles.settingItem}>
                  <View style={styles.settingInfo}>
                    <Text style={styles.settingLabel}>Background Music</Text>
                    <Text style={styles.settingDescription}>
                      Play background music during flights
                    </Text>
                  </View>
                  <Switch
                    value={musicEnabled}
                    onValueChange={saveMusicSetting}
                    trackColor={{ false: 'rgba(200, 200, 200, 0.5)', true: 'rgba(235, 31, 72, 0.5)' }}
                    thumbColor={musicEnabled ? 'rgba(235, 31, 72, 1)' : 'rgba(200, 200, 200, 1)'}
                  />
                </View>
              </View>

              {/* Haptic Settings */}
              <View style={styles.settingsSection}>
                <Text style={styles.sectionTitle}>HAPTIC SETTINGS</Text>
                
                <View style={styles.settingItem}>
                  <View style={styles.settingInfo}>
                    <Text style={styles.settingLabel}>Vibration</Text>
                    <Text style={styles.settingDescription}>
                      Enable vibration feedback during gameplay
                    </Text>
                  </View>
                  <Switch
                    value={vibrationEnabled}
                    onValueChange={saveVibrationSetting}
                    trackColor={{ false: 'rgba(200, 200, 200, 0.5)', true: 'rgba(235, 31, 72, 0.5)' }}
                    thumbColor={vibrationEnabled ? 'rgba(235, 31, 72, 1)' : 'rgba(200, 200, 200, 1)'}
                  />
                </View>
              </View>

              {/* Data Management */}
              <View style={styles.settingsSection}>
                <Text style={styles.sectionTitle}>DATA MANAGEMENT</Text>
                
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={handleResetFlightLog}
                  activeOpacity={0.8}
                >
                  <Text style={styles.actionButtonText}>Reset Flight Log</Text>
                  <Text style={styles.actionButtonDescription}>
                    Delete all flight history
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.actionButton, styles.dangerButton]}
                  onPress={handleResetAllData}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.actionButtonText, styles.dangerButtonText]}>
                    Reset All Data
                  </Text>
                  <Text style={styles.actionButtonDescription}>
                    Delete all data and reset settings
                  </Text>
                </TouchableOpacity>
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
  settingsContainer: {
    marginTop: 20,
    gap: 24,
  },
  settingsSection: {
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
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(48, 48, 48, 0.1)',
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: 'rgba(48, 48, 48, 1)',
    fontFamily: 'Montserrat',
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 12,
    fontWeight: '500',
    color: 'rgba(48, 48, 48, 0.6)',
    fontFamily: 'Montserrat',
  },
  actionButton: {
    backgroundColor: 'rgba(255, 255, 255, 1)',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'rgba(48, 48, 48, 0.2)',
  },
  dangerButton: {
    backgroundColor: 'rgba(255, 255, 255, 1)',
    borderColor: 'rgba(235, 31, 72, 0.5)',
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '800',
    color: 'rgba(48, 48, 48, 1)',
    fontFamily: 'Montserrat',
    marginBottom: 4,
  },
  dangerButtonText: {
    color: 'rgba(235, 31, 72, 1)',
  },
  actionButtonDescription: {
    fontSize: 12,
    fontWeight: '500',
    color: 'rgba(48, 48, 48, 0.6)',
    fontFamily: 'Montserrat',
  },
});

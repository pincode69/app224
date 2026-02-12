import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  TextInput,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

type Props = {
  onFinish: () => void;
};

const USER_NAME_KEY = '@user_name';

export default function LaunchScreen({ onFinish }: Props) {
  const [userName, setUserName] = useState('');

  const handleGetStarted = async () => {
    if (userName.trim()) {
      await AsyncStorage.setItem(USER_NAME_KEY, userName.trim());
    }
    await AsyncStorage.setItem('wasOnLaunch', 'true');
    onFinish();
  };

  return (
    <ImageBackground
      source={require('@assets/images/launch-bg.png')}
      style={styles.background}
      resizeMode="cover"
    >
      <SafeAreaProvider>
        <SafeAreaView style={styles.safeContainer}>

          <View style={styles.content}>
            <Text style={styles.title}>Captain,</Text>
            <Text style={styles.subtitle}>the sky is calling!</Text>

            <Text style={styles.description}>
              Your flights await across continents — from sunrise to starlight.
              Earn your wings, climb the ranks, and become the ultimate pilot.
              Let’s fly!
            </Text>

            <View style={styles.inputContainer}>
              <TextInput
                style={styles.nameInput}
                placeholder="Enter your name"
                placeholderTextColor="rgba(255,255,255,0.7)"
                value={userName}
                onChangeText={setUserName}
                autoCapitalize="words"
              />
            </View>

            <View style={styles.btnCover}>
              <TouchableOpacity
                style={[styles.button, !userName.trim() && styles.buttonDisabled]}
                onPress={handleGetStarted}
                disabled={!userName.trim()}
                activeOpacity={0.8}
              >
                <Text style={styles.buttonTextStart}>Start</Text>
              </TouchableOpacity>
            </View>
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  background: {
    flex: 1,
    backgroundColor: 'rgba(235, 31, 72, 1)',
    justifyContent: 'flex-end',
  },
  content: {
    paddingHorizontal: 28,
    paddingBottom: 60,
    alignItems: 'center',
  },

  title: {
    fontSize: 36,
    fontWeight: '900',
    color: '#fff',
    fontFamily: 'Montserrat',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    textAlign: 'center',
  },

  subtitle: {
    fontSize: 22,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.9)',
    fontFamily: 'Montserrat',
    letterSpacing: 1,
    textAlign: 'center',
    marginBottom: 20,
  },

  description: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 26,
    fontFamily: 'Montserrat',
    fontWeight: '500',
    maxWidth: 340,
  },

  inputContainer: {
    width: '100%',
    marginBottom: 28,
  },

  nameInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.44)',
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.97)',
    color: '#fff',
    fontSize: 16,
    fontFamily: 'Montserrat',
    textAlign: 'center',
  },

  btnCover: {
    alignItems: 'center',
    width: '100%',
  },

  button: {
    width: '70%',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 40,
    paddingVertical: 16,
    backgroundColor: 'rgba(255, 181, 195, 1)',
  },

  buttonDisabled: {
    backgroundColor: 'rgba(255, 181, 195, 0.7)',
  },

  buttonTextStart: {
    color: 'rgba(192, 112, 128, 1)',
    fontSize: 20,
    fontWeight: '600',
    textTransform: 'uppercase',
    fontFamily: 'Montserrat',
    letterSpacing: 1.5,
  },
});

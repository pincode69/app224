import React, { useState, useEffect, useRef } from 'react';
import {
  Text,
  View,
  StyleSheet,
  ImageBackground,
  TouchableOpacity,
  Dimensions,
  Image,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
// import Sound from 'react-native-sound';
import SoundPlayer from "react-native-sound-player";

import { flights } from '../data/flights';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GAME_AREA_HEIGHT = 400;
const GAME_AREA_WIDTH = SCREEN_WIDTH;
const PLANE_SIZE = 120;
const PLANE_COLLISION_SIZE = 80;
const PLANE_X = 60;
const PLANE_SPEED = 5;
const BIRD_SIZE = 45;
const BIRD_SPEED = 3;
const BIRD_SPAWN_INTERVAL = 1500;
const CLOUD_SIZE_MIN = 120;
const CLOUD_SIZE_MAX = 180;
const CLOUD_SPEED = 2;
const CLOUD_SPAWN_INTERVAL = 2000;
const CLOUD_IMAGES = [
  require('@assets/images/clouds/1.png'),
  require('@assets/images/clouds/2.png'),
  require('@assets/images/clouds/3.png'),
];

export default function GameScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { flightId, level } = (route.params as any) || {};

  const flight = flights.find(f => f.id === flightId);
  const gameDuration = flight?.durationMinutes 
    ? ((flight.durationMinutes / 60) * 60 * 1000)
    : 60000;

  const getCloudSpawnInterval = () => {
    const weather = flight?.weather?.toLowerCase() || '';
    if (weather.includes('storm')) {
      return 500;
    } else if (weather.includes('cloudy') || weather.includes('windy') || weather.includes('partly cloudy')) {
      return 1000;
    }
    return CLOUD_SPAWN_INTERVAL;
  };

  const cloudSpawnInterval = getCloudSpawnInterval();

  const [planeY, setPlaneY] = useState(GAME_AREA_HEIGHT / 2 - PLANE_SIZE / 2);
  const [birds, setBirds] = useState<Array<{ id: number; x: number; y: number }>>([]);
  const [clouds, setClouds] = useState<Array<{ id: number; x: number; y: number; size: number; imageIndex: number }>>([]);
  const [birdHits, setBirdHits] = useState(0);
  const [gameTime, setGameTime] = useState(0);
  const [isGameActive, setIsGameActive] = useState(true);
  const [isGameOver, setIsGameOver] = useState(false);
  const [passengerRating, setPassengerRating] = useState<number | null>(null);

  const birdIdCounter = useRef(0);
  const cloudIdCounter = useRef(0);
  const gameLoopRef = useRef<number | null>(null);
  const birdSpawnTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const cloudSpawnTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef(Date.now());
  const birdHitsRef = useRef(0);
  // const soundRef = useRef<SoundPlayer | null>(null);

  useEffect(() => {
    try {
      SoundPlayer.playSoundFile('bg', 'mp3');

      const interval = setInterval(() => {
        SoundPlayer.getInfo().then(info => {
          if (info.currentTime >= info.duration - 0.5) {
            SoundPlayer.playSoundFile('bg', 'mp3');
          }
        }).catch(() => {});
      }, 1000);

      return () => {
        clearInterval(interval);
        SoundPlayer.stop();
      };
    } catch (e) {
      console.log('Cannot play sound file:', e);
    }
  }, []);

  useEffect(() => {
    if (!isGameActive || isGameOver) return;

    const timerInterval = setInterval(() => {
      const elapsed = Date.now() - startTimeRef.current;
      setGameTime(elapsed);

      if (elapsed >= gameDuration) {
        setIsGameActive(false);
        setIsGameOver(true);
        clearInterval(timerInterval);
        
        const currentBirdHits = birdHitsRef.current;
        const rating = Math.max(0, 5 - (currentBirdHits * 0.5));
        setPassengerRating(rating);
        
        saveFlightResult(rating, currentBirdHits);
      }
    }, 100);

    birdSpawnTimerRef.current = setInterval(() => {
      if (isGameActive && !isGameOver) {
        spawnBird();
      }
    }, BIRD_SPAWN_INTERVAL);

    cloudSpawnTimerRef.current = setInterval(() => {
      if (isGameActive && !isGameOver) {
        spawnCloud();
      }
    }, cloudSpawnInterval);

    const gameLoop = () => {
      if (!isGameActive || isGameOver) return;

      setBirds(prevBirds => {
        return prevBirds.map(bird => ({
          ...bird,
          x: bird.x - BIRD_SPEED,
        })).filter(bird => {
          if (bird.x + BIRD_SIZE < 0) return false;

          const collisionOffset = (PLANE_SIZE - PLANE_COLLISION_SIZE) / 2;
          const planeLeft = PLANE_X + collisionOffset;
          const planeRight = PLANE_X + PLANE_SIZE - collisionOffset;
          const planeTop = planeY + collisionOffset;
          const planeBottom = planeY + PLANE_SIZE - collisionOffset;

          const birdLeft = bird.x;
          const birdRight = bird.x + BIRD_SIZE;
          const birdTop = bird.y;
          const birdBottom = bird.y + BIRD_SIZE;

          if (
            planeRight > birdLeft &&
            planeLeft < birdRight &&
            planeBottom > birdTop &&
            planeTop < birdBottom
          ) {
            setBirdHits(prev => {
              const newCount = prev + 1;
              birdHitsRef.current = newCount;
              return newCount;
            });
            return false;
          }

          return true;
        });
      });

      setClouds(prevClouds => {
        return prevClouds.map(cloud => ({
          ...cloud,
          x: cloud.x - CLOUD_SPEED,
        })).filter(cloud => cloud.x + cloud.size > -cloud.size);
      });

      gameLoopRef.current = requestAnimationFrame(gameLoop);
    };

    gameLoopRef.current = requestAnimationFrame(gameLoop);

    return () => {
      if (gameLoopRef.current) {
        cancelAnimationFrame(gameLoopRef.current);
      }
      if (birdSpawnTimerRef.current) {
        clearInterval(birdSpawnTimerRef.current);
      }
      if (cloudSpawnTimerRef.current) {
        clearInterval(cloudSpawnTimerRef.current);
      }
      clearInterval(timerInterval);
    };
  }, [isGameActive, isGameOver, planeY, gameDuration, cloudSpawnInterval]);

  // useFocusEffect(
  //   useCallback(() => {
  //     let isCancelled = false;
  //     let bgSound: Sound | null = null;

  //     const loadAndPlaySound = () => {
  //       Sound.setCategory('Playback');

  //       bgSound = new Sound(require('@/assets/music/bg.mp3'), (error) => {
  //         if (error) {
  //           console.log('Error load music:', error);
  //           return;
  //         }

  //         if (isCancelled) {
  //           bgSound?.release();
  //           return;
  //         }

  //         bgSound?.setNumberOfLoops(-1);
  //         bgSound?.play((success) => {
  //           if (!success) {
  //             console.log('Error load music');
  //           }
  //         });

  //         soundRef.current = bgSound;
  //       });
  //     };

  //     loadAndPlaySound();

  //     return () => {
  //       isCancelled = true;
  //       if (soundRef.current) {
  //         soundRef.current.stop(() => {
  //           soundRef.current?.release();
  //           soundRef.current = null;
  //         });
  //       }
  //     };
  //   }, [])
  // );

  const spawnBird = () => {
    const randomY = Math.random() * (GAME_AREA_HEIGHT - BIRD_SIZE);
    const newBird = {
      id: birdIdCounter.current++,
      x: GAME_AREA_WIDTH,
      y: randomY,
    };
    setBirds(prev => [...prev, newBird]);
  };

  const spawnCloud = () => {
    const randomY = Math.random() * (GAME_AREA_HEIGHT - CLOUD_SIZE_MAX);
    const randomSize = CLOUD_SIZE_MIN + Math.random() * (CLOUD_SIZE_MAX - CLOUD_SIZE_MIN);
    const randomImageIndex = Math.floor(Math.random() * CLOUD_IMAGES.length);
    const newCloud = {
      id: cloudIdCounter.current++,
      x: GAME_AREA_WIDTH,
      y: randomY,
      size: randomSize,
      imageIndex: randomImageIndex,
    };
    setClouds(prev => [...prev, newCloud]);
  };

  const movePlaneUp = () => {
    if (!isGameActive || isGameOver) return;
    setPlaneY(prev => Math.max(0, prev - PLANE_SPEED));
  };

  const movePlaneDown = () => {
    if (!isGameActive || isGameOver) return;
    setPlaneY(prev => Math.min(GAME_AREA_HEIGHT - PLANE_SIZE, prev + PLANE_SPEED));
  };

  const formatTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const formatGameDuration = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const saveFlightResult = async (rating: number, hits: number) => {
    if (!flight) return;
    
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
    
    try {
      const flightResult: FlightResult = {
        flightId: flight.id,
        flightTitle: flight.title,
        from: flight.from,
        to: flight.to,
        level: level,
        birdHits: hits,
        rating: rating,
        date: new Date().toISOString(),
      };
      
      const existingResults = await AsyncStorage.getItem('flightResults');
      const results = existingResults ? JSON.parse(existingResults) : [];
      
      const existingIndex = results.findIndex(
        (r: FlightResult) => r.flightId === flight.id && r.level === level
      );
      
      if (existingIndex >= 0) {
        results[existingIndex] = flightResult;
      } else {
        results.push(flightResult);
      }
      
      await AsyncStorage.setItem('flightResults', JSON.stringify(results));
    } catch (error) {
      console.error('Error saving flight result:', error);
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

  const remainingTime = Math.max(0, gameDuration - gameTime);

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

          <View style={styles.gameContainer}>
            <View style={styles.gameInfo}>
              <Text style={styles.infoText}>Errors: {birdHits}</Text>
              <Text style={styles.infoText}>
                Time: {formatTime(remainingTime)} / {formatGameDuration(gameDuration)}
              </Text>
            </View>
            <View style={styles.gameArea}>
              {clouds.map(cloud => (
                <Image
                  key={cloud.id}
                  source={CLOUD_IMAGES[cloud.imageIndex]}
                  style={[
                    styles.cloud,
                    {
                      left: cloud.x,
                      top: cloud.y,
                      width: cloud.size,
                      height: cloud.size,
                    },
                  ]}
                  resizeMode="contain"
                />
              ))}

              {birds.map(bird => (
                <Image
                  key={bird.id}
                  source={require('@assets/images/game/bird.gif')}
                  style={[
                    styles.bird,
                    {
                      left: bird.x,
                      top: bird.y,
                    },
                  ]}
                  resizeMode="contain"
                />
              ))}

              <Image
                source={require('@assets/images/game/plane.gif')}
                style={[
                  styles.plane,
                  {
                    left: PLANE_X,
                    top: planeY,
                  },
                ]}
                resizeMode="contain"
              />
            </View>

            {isGameOver && passengerRating !== null && (
              <View style={styles.gameOverlay}>
                <View style={styles.gameOverContent}>
                  <Text style={styles.gameOverTitle}>FLIGHT COMPLETED</Text>
                  <Text style={styles.gameOverSubtitle}>Passenger Rating</Text>
                  {renderStars(passengerRating)}
                  <Text style={styles.ratingText}>{passengerRating.toFixed(1)} / 5.0</Text>
                  <Text style={styles.birdHitsText}>
                    Bird Hits: {birdHits}
                  </Text>
                  {birdHits === 0 && (
                    <Text style={styles.perfectText}>Perfect flight! Passengers loved it! ✈️</Text>
                  )}
                  <TouchableOpacity
                    style={styles.restartButton}
                    onPress={() => navigation.goBack()}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.restartButtonText}>BACK TO FLIGHTS</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {!isGameOver && (
              <View style={styles.controls}>
                <TouchableOpacity
                  style={styles.controlButton}
                  onPress={movePlaneUp}
                  onPressIn={movePlaneUp}
                  activeOpacity={0.7}
                >
                  <Text style={styles.controlButtonText}>↑ UP</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.controlButton}
                  onPress={movePlaneDown}
                  onPressIn={movePlaneDown}
                  activeOpacity={0.7}
                >
                  <Text style={styles.controlButtonText}>↓ DOWN</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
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
  gameInfo: {
    paddingRight: 20,
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
  },
  infoText: {
    fontSize: 16,
    color: 'rgb(48, 48, 48)',
    fontWeight: '700',
    fontFamily: 'Montserrat',
    marginBottom: 4,
  },
  gameContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 20
  },
  gameArea: {
    height: GAME_AREA_HEIGHT,
    width: GAME_AREA_WIDTH,
    backgroundColor: 'rgba(135, 206, 235, 0.4)',
    position: 'relative',
    overflow: 'hidden',
  },
  plane: {
    position: 'absolute',
    width: PLANE_SIZE,
    height: PLANE_SIZE,
    zIndex: 10,
  },
  bird: {
    position: 'absolute',
    width: BIRD_SIZE,
    height: BIRD_SIZE,
    zIndex: 5,
  },
  cloud: {
    position: 'absolute',
    opacity: 0.9,
    zIndex: 1,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    marginTop: 20,
    marginBottom: 20,
  },
  controlButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    minWidth: 120,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  controlButtonText: {
    fontSize: 18,
    fontWeight: '800',
    color: 'rgba(48, 48, 48, 1)',
    fontFamily: 'Montserrat',
    letterSpacing: 1,
  },
  gameOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
  },
  gameOverContent: {
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    minWidth: 280,
  },
  gameOverTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: 'rgba(48, 48, 48, 1)',
    fontFamily: 'Montserrat',
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: 16,
  },
  gameOverSubtitle: {
    fontSize: 18,
    fontWeight: '700',
    color: 'rgba(48, 48, 48, 0.8)',
    fontFamily: 'Montserrat',
    marginBottom: 12,
    marginTop: 8,
  },
  starsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 12,
  },
  star: {
    fontSize: 32,
    color: 'rgba(255, 193, 7, 1)',
    marginHorizontal: 2,
  },
  emptyStar: {
    color: 'rgba(200, 200, 200, 0.5)',
  },
  ratingText: {
    fontSize: 20,
    fontWeight: '700',
    color: 'rgba(48, 48, 48, 1)',
    fontFamily: 'Montserrat',
    marginBottom: 8,
  },
  birdHitsText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'rgba(48, 48, 48, 0.7)',
    fontFamily: 'Montserrat',
    marginBottom: 12,
  },
  perfectText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(76, 175, 80, 1)',
    fontFamily: 'Montserrat',
    marginBottom: 16,
    textAlign: 'center',
  },
  restartButton: {
    backgroundColor: 'rgba(235, 31, 72, 1)',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  restartButtonText: {
    fontSize: 14,
    fontWeight: '800',
    color: 'rgba(255, 255, 255, 1)',
    fontFamily: 'Montserrat',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
});

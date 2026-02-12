import React, { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import RootNavigator from './_layout';
import LaunchScreen from './src/srceens/Launch';

// import { MANAGER } from './manager';

function App() {
  const [showLaunch, setShowLaunch] = useState<boolean | null>(null);

  useEffect(() => {
    const init = async () => {
      // await playSound();
      const wasOnLaunch = await AsyncStorage.getItem('wasOnLaunch');
      setShowLaunch(wasOnLaunch !== 'true');
    };

    init();
  }, []);

  if (showLaunch === null) return null;

  if (showLaunch) {
    return <LaunchScreen onFinish={() => setShowLaunch(false)} />;
  }

  return (
    <RootNavigator />

    // <MANAGER />
  );
}

export default App;

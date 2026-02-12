import React from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  View,
  Text,
} from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { MenuHomeIcon } from './icons/MenuHomeIcon';
import { MenuStatisticIcon } from './icons/MenuStatisticIcon';
import { MenuSettingsIcon } from './icons/MenuSettingsIcon';

type MenuItem = 'flights' | 'status' | 'settings';

const icons: Record<MenuItem, React.ComponentType<{ color?: string }>> = {
  flights: MenuHomeIcon,
  status: MenuStatisticIcon,
  settings: MenuSettingsIcon
};

export default function BottomFloatingMenu({ state, navigation }: BottomTabBarProps) {
  const routes = state.routes;

  const handlePress = (item: string, index: number) => {
    const isFocused = state.index === index;
    if (!isFocused) {
      navigation.navigate(item as never);
    }
  };

  return (
    <View style={styles.tabBar}>
      {routes.map((route, index) => {
        const item = route.name as MenuItem;
        const IconComponent = icons[item];
        const isFocused = state.index === index;

        if (!IconComponent) return null;

        return (
          <TouchableOpacity
            key={item}
            onPress={() => handlePress(item, index)}
            style={[styles.tabItem, isFocused && styles.tabItemActive]}
            activeOpacity={0.8}
          >
            <View style={[styles.iconWrap, isFocused && styles.iconActive]}>
              <IconComponent color={isFocused ? '#eb1f48' : '#ccc'} />
            </View>
            <Text style={[styles.label, isFocused && styles.labelActive]}>
              {item}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-start',
    height: 92,
    backgroundColor: 'rgb(48, 48, 48)',
    borderTopWidth: 1,
    borderTopColor: '#ccc',
    paddingTop: 12
  },

  tabItem: {
    flex: 1,
    alignItems: 'center',
  },

  tabItemActive: {
  },

  iconWrap: {
  },

  iconActive: {
    transform: [{ scale: 1.1 }],
  },

  label: {
    color: '#ccc',
    fontSize: 12,
    textTransform: 'uppercase',
    fontWeight: '500',
    fontFamily: 'Montserrat',
    marginTop: 6,
  },

  labelActive: {
    color: '#eb1f48',
    fontWeight: '800',
  },
});

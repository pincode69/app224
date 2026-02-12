import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity
} from "react-native";
import { RulesIcon } from "./icons/RulesIcon";
// import { useNavigation } from "@react-navigation/native";

type Props = {
  title: string;
  showRulesBtn?: boolean;
  onRulesPress?: () => void;
  // isGift?: boolean;
};

export default function HeaderComponent({
  title = "",
  showRulesBtn = false,
  onRulesPress = () => {},
}: Props) {

  return (
    <View style={styles.container}>
      {showRulesBtn && (
        <TouchableOpacity 
          onPress={onRulesPress}
          style={styles.rulesButton}
          activeOpacity={0.7}
        >
          <RulesIcon />
          {/* <Text style={styles.rulesIcon}>📋</Text> */}
        </TouchableOpacity>
      )}
      <View style={styles.center}>
        <Text style={styles.title}>{title}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 70,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    paddingHorizontal: 20,
  },

  center: {
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    color: "rgba(48, 48, 48, 1)",
    fontSize: 22,
    fontWeight: "800",
    fontFamily: 'SUSE',
    textTransform: "uppercase",
    letterSpacing: 1.2,
  },
  rulesButton: {
    position: "absolute",
    left: 20,
    top: 5,
    width: 60,
    height: 60,
    borderRadius: 60,
    backgroundColor: "rgba(255, 255, 255, 1)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  rulesIcon: {
    fontSize: 20,
  },
});

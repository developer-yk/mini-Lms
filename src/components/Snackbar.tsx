import { Colors } from "@constants/colors";
import { Icons } from "@constants/icons";
import { useSnackbarStore } from "@store/snackbarStore";
import { useEffect, useRef } from "react";
import { Animated, Text, TouchableOpacity, View } from "react-native";

const VARIANT_STYLES = {
  success: { bg: "bg-emerald-600", icon: Icons.SNACK_SUCCESS },
  error: { bg: "bg-red-600", icon: Icons.SNACK_ERROR },
  info: { bg: "bg-indigo-600", icon: Icons.SNACK_INFO },
  warning: { bg: "bg-amber-600", icon: Icons.SNACK_WARNING },
};

export function Snackbar() {
  const { visible, message, variant, duration, hide } = useSnackbarStore();
  const translateY = useRef(new Animated.Value(100)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          useNativeDriver: true,
          tension: 80,
          friction: 12,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();

      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        dismissSnackbar();
      }, duration);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [visible, duration]);

  const dismissSnackbar = () => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: 100,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start(() => {
      hide();
    });
  };

  if (!visible) return null;

  const style = VARIANT_STYLES[variant];

  return (
    <Animated.View
      style={{
        position: "absolute",
        bottom: 50,
        left: 16,
        right: 16,
        zIndex: 9999,
        transform: [{ translateY }],
        opacity,
      }}
    >
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={dismissSnackbar}
        className={`${style.bg} rounded-xl px-4 py-3.5 flex-row items-center shadow-lg`}
        style={{
          shadowColor: Colors.shadow,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.2,
          shadowRadius: 8,
          elevation: 8,
        }}
      >
        <View className="w-7 h-7 rounded-full bg-white/20 items-center justify-center mr-3">
          <Text className="text-white font-bold text-sm">{style.icon}</Text>
        </View>
        <Text
          className="text-white font-medium text-sm flex-1 leading-5"
          numberOfLines={3}
        >
          {message}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

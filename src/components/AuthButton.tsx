import { Text, TouchableOpacity, ViewStyle } from "react-native";

interface AuthButtonProps {
  label: string;
  onPress: () => void;
  loading?: boolean;
  loadingLabel?: string;
  disabled?: boolean;
  style?: ViewStyle;
}

export function AuthButton({
  label,
  onPress,
  loading = false,
  loadingLabel,
  disabled = false,
  style,
}: AuthButtonProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      className="bg-indigo-600 rounded-xl items-center"
      style={[
        { paddingVertical: 16, opacity: disabled || loading ? 0.7 : 1 },
        style,
      ]}
    >
      <Text className="text-white font-bold text-base">
        {loading ? (loadingLabel ?? `${label}...`) : label}
      </Text>
    </TouchableOpacity>
  );
}

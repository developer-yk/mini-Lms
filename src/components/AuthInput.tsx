import { useState } from "react";
import {
  KeyboardTypeOptions,
  ReturnKeyTypeOptions,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

interface AuthInputProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  error?: string;
  hint?: string;
  /** If true, renders a password field with show/hide toggle */
  isPassword?: boolean;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  autoCorrect?: boolean;
  editable?: boolean;
  returnKeyType?: ReturnKeyTypeOptions;
  onSubmitEditing?: () => void;
}

export function AuthInput({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  hint,
  isPassword = false,
  keyboardType = "default",
  autoCapitalize = "none",
  autoCorrect = false,
  editable = true,
  returnKeyType,
  onSubmitEditing,
}: AuthInputProps) {
  const [showPassword, setShowPassword] = useState(false);
  const secure = isPassword && !showPassword;

  return (
    <View className="mb-5">
      <Text className="text-gray-700 font-semibold mb-2">{label}</Text>

      <View
        className="flex-row items-center bg-gray-100 rounded-xl px-4"
        style={{ paddingVertical: 14 }}
      >
        <TextInput
          style={{ flex: 1, fontSize: 15, color: "#111827" }}
          placeholder={placeholder}
          placeholderTextColor="#9ca3af"
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={autoCorrect}
          secureTextEntry={secure}
          value={value}
          onChangeText={onChangeText}
          editable={editable}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
        />
        {isPassword && (
          <TouchableOpacity
            onPress={() => setShowPassword((v) => !v)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text style={{ fontSize: 18 }}>{showPassword ? "👁️" : "👁️‍🗨️"}</Text>
          </TouchableOpacity>
        )}
      </View>

      {error ? (
        <Text className="text-red-500 text-xs mt-1">{error}</Text>
      ) : hint ? (
        <Text className="text-gray-400 text-xs mt-1">{hint}</Text>
      ) : null}
    </View>
  );
}

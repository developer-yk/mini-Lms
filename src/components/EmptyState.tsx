import { Illustrations } from "@constants/icons";
import React from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";

// Generic illustration URLs mapped by context — uses centralized Icons/Illustrations constants
const ILLUSTRATIONS: Record<string, any> = {
  "📚": Illustrations.BOOKS,
  "🔍": Illustrations.SEARCH,
  "🔖": Illustrations.BOOKMARK,
  "👤": Illustrations.PROFILE,
  "❌": Illustrations.ERROR,
  default: Illustrations.DEFAULT,
};

interface EmptyStateProps {
  icon?: string;
  title: string;
  message: string;
  action?: {
    label: string;
    onPress: () => void;
  };
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon = "📚",
  title,
  message,
  action,
}) => {
  const imageSource = ILLUSTRATIONS[icon] ?? ILLUSTRATIONS.default;

  return (
    <View className="flex-1 items-center justify-center p-6">
      <Image
        source={imageSource}
        style={{ width: 120, height: 120, marginBottom: 24, opacity: 0.85 }}
        resizeMode="contain"
      />
      <Text className="text-2xl font-bold text-gray-900 mb-3 text-center">
        {title}
      </Text>
      <Text className="text-gray-500 text-center text-base leading-6 mb-8 max-w-xs">
        {message}
      </Text>
      {action && (
        <TouchableOpacity
          onPress={action.onPress}
          className="bg-indigo-600 rounded-xl px-8 py-4"
        >
          <Text className="text-white font-semibold text-base">
            {action.label}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

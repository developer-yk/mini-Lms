import { Colors } from "@constants/colors";
import { Strings } from "@constants/strings";
import React from "react";
import { ActivityIndicator, Text, View } from "react-native";

/**
 * LoadingOverlay Component
 * Displays a semi-transparent overlay with loading indicator
 * Generic and reusable across the app
 */

export interface LoadingOverlayProps {
  visible?: boolean;
  message?: string;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  visible = false,
  message = Strings.LOADING_DEFAULT,
}) => {
  if (!visible) return null;

  return (
    <View className="absolute inset-0 bg-black/50 flex items-center justify-center z-50">
      <View className="bg-white rounded-2xl p-8 items-center shadow-lg">
        <ActivityIndicator size="large" color={Colors.primary} />
        {message && (
          <Text className="mt-4 text-gray-700 text-center font-medium">
            {message}
          </Text>
        )}
      </View>
    </View>
  );
};

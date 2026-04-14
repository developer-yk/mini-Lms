import { useNetworkStatus } from "@/hooks";
import { Icons } from "@constants/icons";
import { Strings } from "@constants/strings";
import React from "react";
import { Text, View } from "react-native";

/**
 * OfflineBanner Component
 * Shows when device is offline
 * Reusable across app to alert user
 */

export const OfflineBanner: React.FC = () => {
  const networkStatus = useNetworkStatus();

  if (networkStatus.isOnline) return null;

  return (
    <View className="bg-red-500 px-4 py-3 flex-row items-center shadow-md">
      <View className="flex-1 flex-row items-center">
        <Text className="text-white text-lg mr-3">{Icons.OFFLINE}</Text>
        <View>
          <Text className="text-white font-semibold">
            {Strings.OFFLINE_TITLE}
          </Text>
          <Text className="text-white text-xs mt-1">{Strings.OFFLINE_MSG}</Text>
        </View>
      </View>
    </View>
  );
};

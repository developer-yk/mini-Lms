import { LoadingOverlay } from "@components/LoadingOverlay";
import { OfflineBanner } from "@components/OfflineBanner";
import { useAuth } from "@hooks";
import { useAuthStore } from "@store/authStore";
import { snackbar } from "@store/snackbarStore";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

/**
 * Profile Edit Screen
 * Allows users to update their profile information
 */

export default function ProfileEditScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { updateProfile } = useAuthStore();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [avatarUri, setAvatarUri] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (user) {
      setFirstName(user.firstName || "");
      setLastName(user.lastName || "");
      setEmail(user.email || "");
      setAvatarUri(user.avatar?.url || user.profileImage || null);
    }
  }, [user]);

  const handlePickImage = useCallback(async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      snackbar.error(
        "Camera roll permission is required to update your photo.",
      );
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      setAvatarUri(result.assets[0].uri);
    }
  }, []);

  /**
   * Validate form
   */
  const validateForm = useCallback(() => {
    const newErrors: Record<string, string> = {};

    if (!firstName.trim()) {
      newErrors.firstName = "First name is required";
    }
    if (!lastName.trim()) {
      newErrors.lastName = "Last name is required";
    }
    if (!email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Invalid email format";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [firstName, lastName, email]);

  /**
   * Handle save profile
   */
  const handleSaveProfile = useCallback(async () => {
    if (!validateForm()) return;

    setIsUpdating(true);
    try {
      const success = await updateProfile({
        firstName,
        lastName,
        email,
        ...(avatarUri ? { profileImage: avatarUri } : {}),
      });

      if (success) {
        snackbar.success("Profile updated successfully!");
        router.back();
      } else {
        snackbar.error("Failed to update profile. Please try again.");
      }
    } catch {
      snackbar.error("Something went wrong. Please try again.");
    } finally {
      setIsUpdating(false);
    }
  }, [
    firstName,
    lastName,
    email,
    avatarUri,
    validateForm,
    updateProfile,
    router,
  ]);

  /**
   * Handle cancel
   */
  const handleCancel = useCallback(() => {
    router.back();
  }, [router]);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
    >
      <SafeAreaView style={{ flex: 1, backgroundColor: "#ffffff" }}>
        <OfflineBanner />

        <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
          {/* Header */}
          <View className="px-4 py-4 border-b border-gray-200">
            <TouchableOpacity onPress={handleCancel} className="mb-4">
              <Text className="text-indigo-600 text-base font-semibold">
                ← Back
              </Text>
            </TouchableOpacity>
            <Text className="text-3xl font-black text-gray-900">
              Edit Profile
            </Text>
            <Text className="text-gray-600 mt-1">
              Update your personal information
            </Text>
          </View>

          {/* Form */}
          <View className="px-4 py-6">
            {/* Avatar Picker */}
            <View className="items-center mb-6">
              <TouchableOpacity onPress={handlePickImage} activeOpacity={0.8}>
                <View className="w-24 h-24 rounded-full bg-indigo-100 items-center justify-center border-4 border-indigo-300 overflow-hidden">
                  {avatarUri ? (
                    <Image
                      source={{ uri: avatarUri }}
                      style={{ width: 96, height: 96, borderRadius: 48 }}
                    />
                  ) : (
                    <Text className="text-4xl">👤</Text>
                  )}
                </View>
                <View className="absolute bottom-0 right-0 bg-indigo-600 rounded-full w-7 h-7 items-center justify-center border-2 border-white">
                  <Text style={{ fontSize: 12 }}>📷</Text>
                </View>
              </TouchableOpacity>
              <Text className="text-gray-500 text-xs mt-2">
                Tap to change photo
              </Text>
            </View>

            {/* First Name */}
            <View className="mb-5">
              <Text className="text-gray-700 font-semibold mb-2">
                First Name
              </Text>
              <TextInput
                className="bg-gray-100 rounded-lg px-4 py-3 text-gray-900"
                placeholder="Enter first name"
                placeholderTextColor="#9ca3af"
                value={firstName}
                onChangeText={setFirstName}
                editable={!isUpdating}
              />
              {errors.firstName && (
                <Text className="text-red-500 text-xs mt-2">
                  {errors.firstName}
                </Text>
              )}
            </View>

            {/* Last Name */}
            <View className="mb-5">
              <Text className="text-gray-700 font-semibold mb-2">
                Last Name
              </Text>
              <TextInput
                className="bg-gray-100 rounded-lg px-4 py-3 text-gray-900"
                placeholder="Enter last name"
                placeholderTextColor="#9ca3af"
                value={lastName}
                onChangeText={setLastName}
                editable={!isUpdating}
              />
              {errors.lastName && (
                <Text className="text-red-500 text-xs mt-2">
                  {errors.lastName}
                </Text>
              )}
            </View>

            {/* Email */}
            <View className="mb-6">
              <Text className="text-gray-700 font-semibold mb-2">Email</Text>
              <TextInput
                className="bg-gray-100 rounded-lg px-4 py-3 text-gray-900"
                placeholder="Enter email"
                placeholderTextColor="#9ca3af"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
                editable={!isUpdating}
              />
              {errors.email && (
                <Text className="text-red-500 text-xs mt-2">
                  {errors.email}
                </Text>
              )}
            </View>

            {/* Info Box */}
            <View className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <Text className="text-blue-900 text-sm leading-5">
                ℹ️ You can update your first name, last name, and email address.
                Some changes may require verification.
              </Text>
            </View>

            {/* Action Buttons */}
            <View className="flex-row gap-3">
              {/* Cancel Button */}
              <TouchableOpacity
                onPress={handleCancel}
                disabled={isUpdating}
                className="flex-1 border-2 border-gray-300 rounded-lg py-4 items-center"
              >
                <Text className="text-gray-700 font-bold text-base">
                  Cancel
                </Text>
              </TouchableOpacity>

              {/* Save Button */}
              <TouchableOpacity
                onPress={handleSaveProfile}
                disabled={isUpdating}
                className="flex-1 bg-indigo-600 rounded-lg py-4 items-center"
              >
                <Text className="text-white font-bold text-base">
                  {isUpdating ? "Saving..." : "💾 Save Changes"}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Change Password */}
            <TouchableOpacity className="mt-6 border-t border-gray-200 pt-6">
              <Text className="text-gray-900 font-semibold text-base mb-2">
                🔐 Change Password
              </Text>
              <Text className="text-gray-600 text-sm">
                For security reasons, you can change your password separately
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>

        <LoadingOverlay visible={isUpdating} message="Updating profile..." />
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

import { EmptyState } from "@components/EmptyState";
import { OfflineBanner } from "@components/OfflineBanner";
import { useAuth } from "@hooks";
import { useAuthStore } from "@store/authStore";
import { useCourseStore } from "@store/courseStore";
import { useRouter } from "expo-router";
import { useCallback } from "react";
import {
  Alert,
  Image,
  Linking,
  SafeAreaView,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

/**
 * Profile Screen
 * Displays user profile information, statistics, and settings
 */

export default function ProfileScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { logout } = useAuthStore();
  const { courses, enrolledCourses } = useCourseStore();

  const bookmarkedCount = courses.filter((c) => c.isBookmarked).length;
  const enrolledCount =
    enrolledCourses.length || user?.enrolledCoursesCount || 0;
  const completedCount = user?.completedCoursesCount || 0;

  /**
   * Handle logout
   */
  const handleLogout = useCallback(async () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          try {
            await logout();
          } catch {
            // logout clears state regardless
          }
        },
      },
    ]);
  }, [logout, router]);

  /**
   * Handle edit profile
   */
  const handleEditProfile = useCallback(() => {
    router.push("/(app)/profile/edit");
  }, [router]);

  /**
   * Handle change password
   */
  const handleChangePassword = useCallback(() => {
    Alert.alert("Change Password", "This feature is coming soon!");
  }, []);

  /**
   * Open system notification settings for this app
   */
  const handleNotifications = useCallback(() => {
    Linking.openSettings();
  }, []);

  /**
   * Show privacy info
   */
  const handlePrivacy = useCallback(() => {
    Alert.alert(
      "Privacy Policy",
      "Mini LMS collects only the data necessary to provide your learning experience (email, username, progress).\n\nWe do not sell your data to third parties. All data is stored securely and you can delete your account at any time.",
      [{ text: "Got it", style: "default" }],
    );
  }, []);

  if (!user) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#ffffff" }}>
        <EmptyState
          icon="👤"
          title="Not logged in"
          message="Please login to view your profile"
          action={{
            label: "Login",
            onPress: () => router.replace("/(auth)/login"),
          }}
        />
      </SafeAreaView>
    );
  }
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#ffffff" }}>
      <OfflineBanner />
      <ScrollView
        showsVerticalScrollIndicator={false}
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        {/* Header */}
        <View className="px-4 py-4 border-b border-gray-200">
          <Text className="text-3xl font-black text-gray-900">
            👤 My Profile
          </Text>
        </View>

        {/* Profile Card */}
        <View className="px-4 py-6">
          <View className="bg-indigo-600 rounded-2xl p-6 items-center mb-6">
            {/* Avatar */}
            <View
              style={{
                width: 96,
                height: 96,
                borderRadius: 48,
                backgroundColor: "white",
                marginBottom: 16,
                alignItems: "center",
                justifyContent: "center",
                borderWidth: 4,
                borderColor: "#a5b4fc",
                overflow: "hidden",
              }}
            >
              {user.profileImage || user.avatar?.url ? (
                <Image
                  source={{ uri: user.profileImage || user.avatar?.url }}
                  style={{ width: 96, height: 96, borderRadius: 48 }}
                />
              ) : (
                <Text className="text-4xl">👤</Text>
              )}
            </View>

            {/* Name */}
            <Text className="text-2xl font-bold text-white mb-1">
              {user.firstName || user.lastName
                ? `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim()
                : user.username}
            </Text>
            <Text className="text-indigo-200">{user.email}</Text>

            {/* Edit Button */}
            <TouchableOpacity
              onPress={handleEditProfile}
              className="mt-4 bg-white rounded-lg px-6 py-2 flex-row items-center"
            >
              <Text className="mr-2">✏️</Text>
              <Text className="text-indigo-600 font-semibold">
                Edit Profile
              </Text>
            </TouchableOpacity>
          </View>

          {/* Stats */}
          <View className="mb-6">
            <Text className="text-gray-900 font-bold text-lg mb-3">
              Learning Stats
            </Text>
            <View className="flex-row gap-3">
              {/* Enrolled */}
              <View className="flex-1 bg-gray-50 rounded-xl p-4 items-center">
                <Text className="text-2xl mb-2">📚</Text>
                <Text className="text-2xl font-bold text-gray-900">
                  {enrolledCount}
                </Text>
                <Text className="text-gray-600 text-xs">Enrolled</Text>
              </View>

              {/* Bookmarked */}
              <View className="flex-1 bg-gray-50 rounded-xl p-4 items-center">
                <Text className="text-2xl mb-2">🔖</Text>
                <Text className="text-2xl font-bold text-gray-900">
                  {bookmarkedCount}
                </Text>
                <Text className="text-gray-600 text-xs">Saved</Text>
              </View>

              {/* Completed */}
              <View className="flex-1 bg-gray-50 rounded-xl p-4 items-center">
                <Text className="text-2xl mb-2">✅</Text>
                <Text className="text-2xl font-bold text-gray-900">
                  {completedCount}
                </Text>
                <Text className="text-gray-600 text-xs">Completed</Text>
              </View>
            </View>
          </View>

          {/* Settings */}
          <View className="mb-6">
            <Text className="text-gray-900 font-bold text-lg mb-3">
              Settings
            </Text>

            {/* Change Password */}
            <TouchableOpacity
              onPress={handleChangePassword}
              className="bg-white border border-gray-200 rounded-xl p-4 mb-3 flex-row items-center justify-between"
            >
              <View className="flex-row items-center">
                <Text className="text-xl mr-3">🔐</Text>
                <View>
                  <Text className="text-gray-900 font-semibold">
                    Change Password
                  </Text>
                  <Text className="text-gray-600 text-xs">
                    Update your password
                  </Text>
                </View>
              </View>
              <Text className="text-gray-400">›</Text>
            </TouchableOpacity>

            {/* Notifications */}
            <TouchableOpacity
              onPress={handleNotifications}
              className="bg-white border border-gray-200 rounded-xl p-4 mb-3 flex-row items-center justify-between"
            >
              <View className="flex-row items-center">
                <Text className="text-xl mr-3">🔔</Text>
                <View>
                  <Text className="text-gray-900 font-semibold">
                    Notifications
                  </Text>
                  <Text className="text-gray-600 text-xs">Manage settings</Text>
                </View>
              </View>
              <Text className="text-gray-400">›</Text>
            </TouchableOpacity>

            {/* Privacy */}
            <TouchableOpacity
              onPress={handlePrivacy}
              className="bg-white border border-gray-200 rounded-xl p-4 flex-row items-center justify-between"
            >
              <View className="flex-row items-center">
                <Text className="text-xl mr-3">🔒</Text>
                <View>
                  <Text className="text-gray-900 font-semibold">Privacy</Text>
                  <Text className="text-gray-600 text-xs">Review settings</Text>
                </View>
              </View>
              <Text className="text-gray-400">›</Text>
            </TouchableOpacity>
          </View>

          {/* About */}
          <View className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
            <Text className="text-gray-900 font-semibold mb-2">
              About Mini LMS v1.0
            </Text>
            <Text className="text-gray-600 text-xs leading-5">
              Mini LMS is a modern learning platform designed to help you
              achieve your educational goals. Keep learning, keep growing! 🚀
            </Text>
          </View>

          {/* Logout Button */}
          <TouchableOpacity
            onPress={handleLogout}
            className="bg-red-500 rounded-lg py-4 items-center mb-4"
          >
            <Text className="text-white font-bold text-base">🚪 Logout</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

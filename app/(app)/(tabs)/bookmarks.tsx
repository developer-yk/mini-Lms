import { Course } from "@/types";
import { CourseCard } from "@components/CourseCard";
import { EmptyState } from "@components/EmptyState";
import { OfflineBanner } from "@components/OfflineBanner";
import { FlashList } from "@shopify/flash-list";
import { useCourseStore } from "@store/courseStore";
import { useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { RefreshControl, SafeAreaView, Text, View } from "react-native";

/**
 * Bookmarks Screen
 * Displays all bookmarked courses by user
 */

export default function BookmarksScreen() {
  const router = useRouter();
  const { courses, toggleBookmark } = useCourseStore();

  const bookmarkedCourses = courses.filter((c) => c.isBookmarked);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 400);
  }, []);

  const handleCoursePress = useCallback(
    (courseId: string) => {
      router.push({
        pathname: "/(app)/course/[id]",
        params: { id: courseId },
      });
    },
    [router],
  );

  const handleBookmark = useCallback(
    async (courseId: string) => {
      await toggleBookmark(courseId);
    },
    [toggleBookmark],
  );

  const renderCourseItem = useCallback(
    ({ item }: { item: Course }) => (
      <CourseCard
        course={item}
        onPress={(course) => handleCoursePress(course.id)}
        onBookmark={handleBookmark}
      />
    ),
    [handleCoursePress, handleBookmark],
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#ffffff" }}>
      <OfflineBanner />

      <View style={{ flex: 1 }}>
        {/* Header */}
        <View className="px-4 py-4 border-b border-gray-200">
          <Text className="text-3xl font-black text-gray-900">
            📖 My Bookmarks
          </Text>
          <Text className="text-gray-600 mt-1">
            {bookmarkedCourses.length}{" "}
            {bookmarkedCourses.length === 1 ? "course saved" : "courses saved"}
          </Text>
        </View>

        {/* List */}
        {bookmarkedCourses.length === 0 ? (
          <EmptyState
            icon="🔖"
            title="No bookmarked courses"
            message="Save courses to view them here later"
            action={{
              label: "Browse Courses",
              onPress: () => router.push("/(app)/(tabs)"),
            }}
          />
        ) : (
          <FlashList
            data={bookmarkedCourses}
            renderItem={renderCourseItem}
            keyExtractor={(item, index) => `${item.id}-${index}`}
            estimatedItemSize={300}
            contentContainerStyle={{
              paddingHorizontal: 16,
              paddingVertical: 16,
            }}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                colors={["#6366f1"]}
                tintColor="#6366f1"
              />
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}

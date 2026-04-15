import { isAIEnabled } from "@/config/ai";
import { Course } from "@/types";
import { CourseCard } from "@components/CourseCard";
import { EmptyState } from "@components/EmptyState";
import { LoadingOverlay } from "@components/LoadingOverlay";
import { OfflineBanner } from "@components/OfflineBanner";
import { Colors } from "@constants/colors";
import { Icons } from "@constants/icons";
import { Strings } from "@constants/strings";
import { useNetworkStatus } from "@hooks";
import { aiService } from "@services/aiService";
import { FlashList } from "@shopify/flash-list";
import { useCourseStore } from "@store/courseStore";
import { snackbar } from "@store/snackbarStore";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

/**
 * Courses Screen (Home)
 * Displays list of available courses
 * Features: search, filter, bookmark, pull-to-refresh, pagination
 */

export default function CoursesScreen() {
  const router = useRouter();
  const {
    courses,
    isLoading,
    error,
    searchQuery,
    enrolledCourses,
    fetchCourses,
    setSearchQuery,
    toggleBookmark,
    getFilteredCourses,
  } = useCourseStore();

  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [aiResults, setAiResults] = useState<Course[] | null>(null);
  const [aiSearching, setAiSearching] = useState(false);
  const [recommendations, setRecommendations] = useState<
    { id: string; reason: string }[]
  >([]);
  const aiDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const networkStatus = useNetworkStatus();
  // Initial fetch on mount
  useEffect(() => {
    const initializeCourses = async () => {
      try {
        const success = await fetchCourses(1, 20, false);
        if (success) {
          setPage(1);
          setHasMore(true);
        }
      } catch {
        snackbar.error(Strings.COURSES_ERROR_LOAD);
      }
    };

    initializeCourses();
  }, []);

  // Fetch recommendations once courses are loaded (AI-powered or local fallback)
  useEffect(() => {
    if (courses.length === 0) return;
    const bookmarkedIds = courses
      .filter((c) => c.isBookmarked)
      .map((c) => c.id);
    const enrolledIds = enrolledCourses.map((c) => c.id);

    // Always compute local fallback (top-rated unseen courses)
    const seenIds = new Set([...bookmarkedIds, ...enrolledIds]);
    const localFallback = courses
      .filter((c) => !seenIds.has(c.id))
      .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))
      .slice(0, 5)
      .map((c) => ({
        id: c.id,
        reason: `${Icons.RATING} ${c.rating ?? "N/A"} rating`,
      }));

    if (isAIEnabled()) {
      // Try AI recommendations; fall back to local if AI fails or returns empty
      aiService
        .getRecommendations(courses, bookmarkedIds, enrolledIds)
        .then((recs) => {
          setRecommendations(recs.length > 0 ? recs : localFallback);
        })
        .catch(() => setRecommendations(localFallback));
    } else {
      setRecommendations(localFallback);
    }
  }, [courses.length]);

  /**
   * Handle refresh
   */
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const success = await fetchCourses(1, 20, true);
      if (success) {
        setPage(1);
        setHasMore(true);
      }
    } catch {
      snackbar.error(Strings.COURSES_ERROR_REFRESH);
    } finally {
      setRefreshing(false);
    }
  }, [fetchCourses]);

  /**
   * Handle load more (pagination)
   */
  const handleLoadMore = useCallback(async () => {
    if (!hasMore || isLoadingMore || !networkStatus.isOnline) return;

    setIsLoadingMore(true);
    try {
      const nextPage = page + 1;
      const success = await fetchCourses(nextPage, 20, false);
      if (success) {
        setPage(nextPage);
      } else {
        setHasMore(false);
      }
    } catch (err) {
      setHasMore(false);
    } finally {
      setIsLoadingMore(false);
    }
  }, [page, hasMore, isLoadingMore, fetchCourses, networkStatus.isOnline]);

  /**
   * Handle search — debounced AI smart search when AI mode is on
   */
  const handleSearch = useCallback(
    (text: string) => {
      setSearchQuery(text);
      if (aiDebounceRef.current) clearTimeout(aiDebounceRef.current);
      if (isAIEnabled() && text.trim().length > 2) {
        setAiSearching(true);
        aiDebounceRef.current = setTimeout(async () => {
          const ids = await aiService.smartSearch(text, courses);
          const ranked = ids
            .map((id) => courses.find((c) => c.id === id))
            .filter(Boolean) as Course[];
          setAiResults(ranked);
          setAiSearching(false);
        }, 600);
      } else {
        setAiResults(null);
      }
    },
    [setSearchQuery, courses],
  );

  /**
   * Navigate to course details
   */
  const handleCoursePress = useCallback(
    (courseId: string) => {
      router.push({
        pathname: "/(app)/course/[id]",
        params: { id: courseId },
      });
    },
    [router],
  );

  /**
   * Handle bookmark toggle
   */
  const handleBookmark = useCallback(
    async (courseId: string) => {
      try {
        await toggleBookmark(courseId);
      } catch {
        snackbar.error(Strings.COURSES_ERROR_BOOKMARK);
      }
    },
    [toggleBookmark],
  );

  const filteredCourses = getFilteredCourses();
  const displayedCourses = aiResults !== null ? aiResults : filteredCourses;

  /**
   * Render course item
   */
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

  /**
   * Render footer loading indicator
   */
  const renderFooter = () => {
    if (!isLoadingMore) return null;
    return (
      <View className="py-4 items-center">
        <ActivityIndicator size="small" color={Colors.primary} />
      </View>
    );
  };

  if (isLoading && courses.length === 0) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text className="mt-4 text-gray-600">{Strings.COURSES_LOADING}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.background }}>
      <OfflineBanner />

      <View style={{ flex: 1 }}>
        {/* Header */}
        <View className="px-4 py-4 border-b border-gray-200">
          <View className="mb-4">
            <Text className="text-3xl font-black text-gray-900">
              {Strings.COURSES_TITLE}
            </Text>
            <Text className="text-gray-600 mt-1">
              {displayedCourses.length}{" "}
              {displayedCourses.length === 1
                ? Strings.COURSES_COUNT_SINGLE
                : Strings.COURSES_COUNT_PLURAL}
            </Text>
          </View>

          {/* Search Bar */}
          <View className="flex-row items-center gap-2">
            <View className="flex-1 flex-row items-center bg-gray-100 rounded-lg px-3 py-2">
              <Text className="text-xl mr-2">
                {aiSearching ? Icons.SEARCH_LOADING : Icons.SEARCH}
              </Text>
              <TextInput
                className="flex-1 text-gray-900 py-1"
                placeholder={Strings.COURSES_SEARCH_PLACEHOLDER}
                placeholderTextColor={Colors.placeholder}
                value={searchQuery}
                onChangeText={handleSearch}
                editable={networkStatus.isOnline}
              />
              {aiSearching && (
                <ActivityIndicator size="small" color={Colors.primary} />
              )}
            </View>
          </View>
        </View>

        {/* AI Recommendations strip — hidden while searching */}
        {recommendations.length > 0 && !searchQuery && (
          <View
            style={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4 }}
          >
            <Text className="text-lg font-bold text-gray-900 mb-2">
              {Strings.COURSES_AI_RECOMMENDATIONS}
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {recommendations.map((rec) => {
                const course = courses.find((c) => c.id === rec.id);
                if (!course) return null;
                return (
                  <TouchableOpacity
                    key={rec.id}
                    onPress={() => handleCoursePress(rec.id)}
                    style={{
                      width: 200,
                      backgroundColor: Colors.primaryMuted,
                      borderRadius: 12,
                      padding: 12,
                      borderWidth: 1,
                      borderColor: Colors.primaryBorder,
                      marginRight: 12,
                    }}
                    accessibilityLabel={`${Strings.COURSES_RECOMMENDED_A11Y} ${course.title}`}
                    accessibilityRole="button"
                  >
                    <Text
                      className="font-semibold text-gray-900 text-sm"
                      numberOfLines={2}
                    >
                      {course.title}
                    </Text>
                    <Text
                      className="text-xs text-indigo-600 mt-1"
                      numberOfLines={2}
                    >
                      {rec.reason}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        )}

        {/* Courses List */}
        {displayedCourses.length === 0 && !isLoading ? (
          <EmptyState
            icon={Icons.SEARCH}
            title={
              searchQuery
                ? Strings.COURSES_EMPTY_TITLE_QUERY
                : Strings.COURSES_EMPTY_TITLE
            }
            message={
              searchQuery
                ? Strings.COURSES_EMPTY_MSG_QUERY
                : Strings.COURSES_EMPTY_MSG
            }
            action={
              searchQuery
                ? {
                    label: Strings.COURSES_EMPTY_ACTION_CLEAR,
                    onPress: () => handleSearch(""),
                  }
                : {
                    label: Strings.COURSES_EMPTY_ACTION_REFRESH,
                    onPress: handleRefresh,
                  }
            }
          />
        ) : (
          <FlashList
            data={displayedCourses}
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
                colors={[Colors.primary]}
                tintColor={Colors.primary}
              />
            }
            onEndReached={handleLoadMore}
            onEndReachedThreshold={0.3}
            ListHeaderComponent={null}
            ListFooterComponent={renderFooter}
          />
        )}

        {/* Error Banner */}
        {error && (
          <View className="px-4 py-2 bg-red-50 border-t border-red-200">
            <Text className="text-red-700 text-sm">{error}</Text>
          </View>
        )}
      </View>

      <LoadingOverlay visible={isLoading && courses.length > 0} />
    </SafeAreaView>
  );
}

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { Course } from "@/types";
import { Colors } from "@constants/colors";
import { Icons, Images } from "@constants/icons";
import { formatters } from "@utils/index";

/**
 * CourseCard Component
 * Displays a single course with image, info, and interaction buttons
 * Fully reusable and memoized for performance
 */

const { width } = Dimensions.get("window");
const cardWidth = width - 32;

interface CourseCardProps {
  course: Course;
  onPress?: (course: Course) => void;
  onBookmark?: (courseId: string, isBookmarked: boolean) => void;
}

export const CourseCard = React.memo<CourseCardProps>(
  ({ course, onPress, onBookmark }) => {
    // Entrance animation
    const opacity = useSharedValue(0);
    const translateY = useSharedValue(20);
    const bookmarkScale = useSharedValue(1);

    useEffect(() => {
      opacity.value = withTiming(1, { duration: 350 });
      translateY.value = withSpring(0, { damping: 16, stiffness: 120 });
    }, []);

    const animatedCardStyle = useAnimatedStyle(() => ({
      opacity: opacity.value,
      transform: [{ translateY: translateY.value }],
    }));

    const animatedBookmarkStyle = useAnimatedStyle(() => ({
      transform: [{ scale: bookmarkScale.value }],
    }));

    const handlePress = useCallback(() => {
      onPress?.(course);
    }, [course, onPress]);

    const handleBookmark = useCallback(() => {
      // Pop animation on bookmark toggle
      bookmarkScale.value = withSpring(1.4, { damping: 6 }, () => {
        bookmarkScale.value = withSpring(1, { damping: 8 });
      });
      onBookmark?.(course.id, !course.isBookmarked);
    }, [course, onBookmark]);

    const studentCountLabel = useMemo(
      () => formatters.formatStudentCount(course.studentsCount),
      [course.studentsCount],
    );

    const ratingLabel = useMemo(
      () => formatters.formatRating(course.rating),
      [course.rating],
    );

    const [imgLoading, setImgLoading] = useState(true);
    const [imgError, setImgError] = useState(false);
    const imageUri = imgError
      ? Images.COURSE_PLACEHOLDER
      : course.thumbnail || Images.COURSE_PLACEHOLDER;

    return (
      <Animated.View style={animatedCardStyle}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={handlePress}
          className="bg-white rounded-xl overflow-hidden mb-4"
          style={styles.card}
          accessibilityLabel={`Course: ${course.title}`}
          accessibilityRole="button"
        >
          {/* Thumbnail */}
          <View
            style={{
              height: 200,
              backgroundColor: Colors.primaryLight,
              overflow: "hidden",
              position: "relative",
            }}
          >
            <Image
              source={{ uri: imageUri }}
              style={{ width: "100%", height: "100%", resizeMode: "cover" }}
              onLoad={() => setImgLoading(false)}
              onError={() => {
                setImgError(true);
                setImgLoading(false);
              }}
            />
            {imgLoading && !imgError && (
              <View
                style={{
                  position: "absolute",
                  inset: 0,
                  alignItems: "center",
                  justifyContent: "center",
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                }}
              >
                <ActivityIndicator size="small" color={Colors.primary} />
              </View>
            )}

            {/* Level Badge */}
            <View
              className="absolute top-3 right-3 bg-indigo-600 rounded-full px-3 py-1"
              style={styles.levelBadge}
            >
              <Text className="text-white text-xs font-bold capitalize">
                {course.level || "All"}
              </Text>
            </View>

            {/* Bookmark Button */}
            <Animated.View
              style={[
                animatedBookmarkStyle,
                { position: "absolute", bottom: 12, right: 12 },
              ]}
            >
              <TouchableOpacity
                onPress={handleBookmark}
                className="bg-white rounded-full w-10 h-10 items-center justify-center"
                style={styles.bookmarkButton}
                accessibilityLabel={
                  course.isBookmarked ? "Remove bookmark" : "Add bookmark"
                }
                accessibilityRole="button"
              >
                <Text className="text-lg">
                  {course.isBookmarked
                    ? Icons.BOOKMARK_ACTIVE
                    : Icons.BOOKMARK_INACTIVE}
                </Text>
              </TouchableOpacity>
            </Animated.View>
          </View>

          {/* Content */}
          <View className="p-4">
            {/* Instructor */}
            <Text className="text-gray-500 text-xs font-medium mb-1">
              By {course.instructor.firstName} {course.instructor.lastName}
            </Text>

            {/* Title */}
            <Text
              className="font-bold text-gray-900 text-base mb-2"
              numberOfLines={2}
              style={styles.title}
            >
              {course.title}
            </Text>

            {/* Description */}
            <Text
              className="text-gray-600 text-sm mb-3 leading-5"
              numberOfLines={2}
              style={styles.description}
            >
              {course.description}
            </Text>

            {/* Stats Row */}
            <View className="flex-row items-center justify-between mb-3">
              <View className="flex-row items-center flex-1">
                <Text className="text-yellow-500 text-lg">{Icons.RATING}</Text>
                <Text className="text-gray-700 text-sm ml-1.5 font-medium">
                  {ratingLabel}
                </Text>
                <Text className="text-gray-500 text-sm ml-2">•</Text>
                <Text className="text-gray-600 text-sm ml-2">
                  {studentCountLabel} students
                </Text>
              </View>
              {course.price && (
                <Text className="font-bold text-indigo-600 text-base">
                  ${course.price.toFixed(2)}
                </Text>
              )}
            </View>

            {/* Duration */}
            {course.duration && (
              <View className="flex-row items-center">
                <Text className="text-gray-500 text-xs mr-1">
                  {Icons.DURATION}
                </Text>
                <Text className="text-gray-500 text-xs">{course.duration}</Text>
              </View>
            )}
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  },
);

CourseCard.displayName = "CourseCard";

const styles = StyleSheet.create({
  card: {
    width: cardWidth,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  levelBadge: {
    backgroundColor: Colors.primary,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  bookmarkButton: {
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 3,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
    lineHeight: 20,
  },
  description: {
    fontSize: 14,
    lineHeight: 18,
  },
});

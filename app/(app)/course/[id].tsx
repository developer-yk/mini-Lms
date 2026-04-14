import { EmptyState } from "@components/EmptyState";
import { OfflineBanner } from "@components/OfflineBanner";
import { useCourseStore } from "@store/courseStore";
import { formatters } from "@utils/index";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  Image,
  Modal,
  SafeAreaView,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function CourseDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getCourseById, toggleBookmark, courses } = useCourseStore();

  const course = id
    ? (getCourseById(id) ?? courses.find((c) => String(c.id) === String(id)))
    : null;

  const [isBookmarking, setIsBookmarking] = useState(false);
  const [showEnrollModal, setShowEnrollModal] = useState(false);

  const handleEnroll = useCallback(() => {
    setShowEnrollModal(true);
  }, []);

  const handleStartLearning = useCallback(() => {
    setShowEnrollModal(false);
    router.push({
      pathname: "/(app)/webview/[courseId]",
      params: { courseId: course!.id },
    });
  }, [course, router]);

  const handleBookmark = useCallback(async () => {
    if (!course) return;
    setIsBookmarking(true);
    try {
      await toggleBookmark(course.id);
    } finally {
      setIsBookmarking(false);
    }
  }, [course, toggleBookmark]);

  const handlePreview = useCallback(() => {
    if (!course) return;
    router.push({
      pathname: "/(app)/webview/[courseId]",
      params: { courseId: course.id },
    });
  }, [course, router]);

  if (!course) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#ffffff" }}>
        <EmptyState
          icon="❌"
          title="Course not found"
          message="The course you're looking for doesn't exist"
          action={{ label: "Back to Courses", onPress: () => router.back() }}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#ffffff" }}>
      <OfflineBanner />

      <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
        {/* Thumbnail */}
        <View
          style={{
            height: 250,
            backgroundColor: "#f3f4f6",
            overflow: "hidden",
          }}
        >
          <Image
            source={{
              uri: course.thumbnail || "https://via.placeholder.com/400x250",
            }}
            style={{ width: "100%", height: "100%", resizeMode: "cover" }}
          />
          <TouchableOpacity
            onPress={() => router.back()}
            style={{
              position: "absolute",
              top: 24,
              left: 16,
              backgroundColor: "white",
              borderRadius: 20,
              width: 40,
              height: 40,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ fontSize: 18 }}>✕</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleBookmark}
            disabled={isBookmarking}
            style={{
              position: "absolute",
              top: 24,
              right: 16,
              backgroundColor: "white",
              borderRadius: 20,
              width: 40,
              height: 40,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ fontSize: 20 }}>
              {isBookmarking ? "⏳" : course.isBookmarked ? "🔖" : "📌"}
            </Text>
          </TouchableOpacity>
          <View
            style={{
              position: "absolute",
              bottom: 12,
              left: 16,
              backgroundColor: "#4f46e5",
              borderRadius: 20,
              paddingHorizontal: 14,
              paddingVertical: 6,
            }}
          >
            <Text
              style={{
                color: "white",
                fontWeight: "700",
                fontSize: 12,
                textTransform: "capitalize",
              }}
            >
              {course.level || "All Levels"}
            </Text>
          </View>
        </View>

        <View className="px-4 py-6">
          {/* Title */}
          <Text className="text-2xl font-black text-gray-900 mb-3">
            {course.title}
          </Text>

          {/* Instructor */}
          <View className="flex-row items-center mb-5 pb-4 border-b border-gray-100">
            <View className="w-10 h-10 rounded-full bg-indigo-100 items-center justify-center mr-3">
              <Text>👨‍🏫</Text>
            </View>
            <View>
              <Text className="text-gray-500 text-xs">Instructor</Text>
              <Text className="text-gray-900 font-semibold">
                {course.instructor.firstName} {course.instructor.lastName}
              </Text>
            </View>
          </View>

          {/* Stats */}
          <View className="flex-row mb-5 gap-3">
            <View className="flex-1 bg-yellow-50 border border-yellow-200 rounded-xl p-4">
              <Text className="text-yellow-600 text-xs font-semibold mb-1">
                Rating
              </Text>
              <Text className="text-xl font-bold text-yellow-600">
                ⭐ {formatters.formatRating(course.rating)}
              </Text>
            </View>
            <View className="flex-1 bg-blue-50 border border-blue-200 rounded-xl p-4">
              <Text className="text-blue-600 text-xs font-semibold mb-1">
                Students
              </Text>
              <Text className="text-xl font-bold text-blue-600">
                👥 {formatters.formatStudentCount(course.studentsCount)}
              </Text>
            </View>
            <View className="flex-1 bg-purple-50 border border-purple-200 rounded-xl p-4">
              <Text className="text-purple-600 text-xs font-semibold mb-1">
                Duration
              </Text>
              <Text className="text-xl font-bold text-purple-600">
                🕐 {course.duration || "N/A"}
              </Text>
            </View>
          </View>

          {/* Price */}
          {course.price && (
            <View className="flex-row items-center justify-between mb-5 bg-green-50 border border-green-200 rounded-xl px-4 py-3">
              <Text className="text-gray-700 font-semibold">Course Price</Text>
              <Text className="text-green-600 text-2xl font-black">
                ${course.price.toFixed(2)}
              </Text>
            </View>
          )}

          {/* Description */}
          <View className="mb-5">
            <Text className="text-gray-900 font-bold text-lg mb-2">
              About this course
            </Text>
            <Text className="text-gray-600 leading-6">
              {course.description}
            </Text>
          </View>

          {/* What you'll learn */}
          <View className="mb-5">
            <Text className="text-gray-900 font-bold text-lg mb-3">
              What you'll learn
            </Text>
            {[
              "Master the fundamentals",
              "Build real-world projects",
              "Get industry-ready skills",
              "Earn a completion certificate",
            ].map((item, i) => (
              <View key={i} className="flex-row items-start mb-2">
                <Text className="text-indigo-600 mr-3 mt-0.5">✓</Text>
                <Text className="text-gray-700 flex-1">{item}</Text>
              </View>
            ))}
          </View>

          {/* Course Content */}
          <View className="mb-5 bg-gray-50 rounded-xl p-4">
            <Text className="text-gray-900 font-bold text-lg mb-3">
              📚 Course Content
            </Text>
            {[
              "Introduction",
              "Fundamentals",
              "Advanced Topics",
              "Projects",
              "Resources",
            ].map((section, i) => (
              <View key={i} className="py-3 border-b border-gray-200">
                <Text className="text-gray-800 font-semibold">
                  {i + 1}. {section}
                </Text>
                <Text className="text-gray-500 text-sm mt-0.5">
                  4-8 lessons
                </Text>
              </View>
            ))}
          </View>

          {/* Action Buttons */}
          <View className="flex-row gap-3 mb-4">
            <TouchableOpacity
              onPress={handleEnroll}
              className="flex-1 bg-indigo-600 rounded-xl py-4 items-center"
              activeOpacity={0.8}
            >
              <Text className="text-white font-bold text-base">
                📖 Enroll Now
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handlePreview}
              className="flex-1 border-2 border-indigo-600 rounded-xl py-4 items-center"
              activeOpacity={0.8}
            >
              <Text className="text-indigo-600 font-bold text-base">
                👁️ Preview
              </Text>
            </TouchableOpacity>
          </View>

          <View className="bg-blue-50 rounded-xl p-4 mb-6">
            <Text className="text-gray-800 font-semibold mb-1">
              Prerequisites
            </Text>
            <Text className="text-gray-600 text-sm">
              No prior experience required. Beginner-friendly!
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Enroll Modal */}
      <Modal
        visible={showEnrollModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowEnrollModal(false)}
      >
        <TouchableOpacity
          style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)" }}
          activeOpacity={1}
          onPress={() => setShowEnrollModal(false)}
        />
        <View
          style={{
            backgroundColor: "white",
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            padding: 24,
            paddingBottom: 40,
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
          }}
        >
          {/* Handle */}
          <View
            style={{
              width: 40,
              height: 4,
              backgroundColor: "#e5e7eb",
              borderRadius: 2,
              alignSelf: "center",
              marginBottom: 20,
            }}
          />

          {/* Course thumbnail */}
          <View className="flex-row items-center mb-5">
            <Image
              source={{
                uri: course.thumbnail || "https://via.placeholder.com/80x80",
              }}
              style={{
                width: 64,
                height: 64,
                borderRadius: 12,
                marginRight: 12,
              }}
            />
            <View style={{ flex: 1 }}>
              <Text
                className="text-gray-900 font-bold text-base"
                numberOfLines={2}
              >
                {course.title}
              </Text>
              <Text className="text-gray-500 text-sm mt-1">
                by {course.instructor.firstName} {course.instructor.lastName}
              </Text>
            </View>
          </View>

          {/* Details row */}
          <View className="flex-row justify-between mb-5 bg-gray-50 rounded-xl p-4">
            <View className="items-center">
              <Text className="text-2xl mb-1">⭐</Text>
              <Text className="text-gray-900 font-bold">
                {formatters.formatRating(course.rating)}
              </Text>
              <Text className="text-gray-500 text-xs">Rating</Text>
            </View>
            <View className="items-center">
              <Text className="text-2xl mb-1">👥</Text>
              <Text className="text-gray-900 font-bold">
                {formatters.formatStudentCount(course.studentsCount)}
              </Text>
              <Text className="text-gray-500 text-xs">Students</Text>
            </View>
            <View className="items-center">
              <Text className="text-2xl mb-1">🕐</Text>
              <Text className="text-gray-900 font-bold">
                {course.duration || "N/A"}
              </Text>
              <Text className="text-gray-500 text-xs">Duration</Text>
            </View>
            <View className="items-center">
              <Text className="text-2xl mb-1">📶</Text>
              <Text className="text-gray-900 font-bold capitalize">
                {course.level || "All"}
              </Text>
              <Text className="text-gray-500 text-xs">Level</Text>
            </View>
          </View>

          <Text className="text-gray-500 text-center text-sm mb-5">
            You're enrolling in this course. Start learning at your own pace!
          </Text>

          <TouchableOpacity
            onPress={handleStartLearning}
            className="bg-indigo-600 rounded-xl py-4 items-center mb-3"
            activeOpacity={0.8}
          >
            <Text className="text-white font-bold text-base">
              🚀 Start Learning
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setShowEnrollModal(false)}
            className="py-3 items-center"
          >
            <Text className="text-gray-500 font-medium">Maybe Later</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

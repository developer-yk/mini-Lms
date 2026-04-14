import { OfflineBanner } from "@components/OfflineBanner";
import { useCourseStore } from "@store/courseStore";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  SafeAreaView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import WebView from "react-native-webview";

/**
 * WebView Screen
 * Displays course content in a beautiful HTML viewer
 * Features: native-to-web communication, error handling
 */

export default function WebViewScreen() {
  const router = useRouter();
  const { courseId } = useLocalSearchParams<{ courseId: string }>();
  const { getCourseById, courses } = useCourseStore();

  // Robust lookup — same fix as course detail screen
  const course = courseId
    ? (getCourseById(courseId) ??
      courses.find((c) => String(c.id) === String(courseId)))
    : null;
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const generateHTML = useCallback(() => {
    if (!course) return "";

    const progress = course.progress ?? 0;
    const levelLabel = course.level
      ? course.level.charAt(0).toUpperCase() + course.level.slice(1)
      : "All Levels";
    const levelColor =
      course.level === "beginner"
        ? "#22c55e"
        : course.level === "intermediate"
          ? "#f97316"
          : "#ef4444";
    const instructorName = [
      course.instructor.firstName,
      course.instructor.lastName,
    ]
      .filter(Boolean)
      .join(" ");
    const instructorImg = course.instructor.image
      ? `<img src="${course.instructor.image}" style="width:36px;height:36px;border-radius:50%;object-fit:cover;border:2px solid rgba(255,255,255,0.5);" />`
      : `<span style="font-size:24px;">👨‍🏫</span>`;
    const priceLabel = course.price ? `$${course.price.toFixed(2)}` : "Free";
    const durationLabel = course.duration ?? "Self-paced";
    const studentsLabel =
      course.studentsCount >= 1000
        ? `${(course.studentsCount / 1000).toFixed(1)}K`
        : String(course.studentsCount);
    const progressLabel =
      progress === 0
        ? "Not started yet — begin your journey!"
        : progress >= 100
          ? "🎉 Course completed!"
          : `${progress}% complete — keep going!`;

    // Level-based objectives
    const objectivesByLevel: Record<string, string[]> = {
      beginner: [
        "Understand the core fundamentals from scratch",
        "Follow along with beginner-friendly examples",
        "Build your first real project step by step",
        "Gain the confidence to keep learning",
      ],
      intermediate: [
        "Deepen your understanding of key patterns",
        "Tackle more complex, real-world scenarios",
        "Refactor and improve existing codebases",
        "Prepare for professional-level work",
      ],
      advanced: [
        "Master advanced architecture and design patterns",
        "Optimize for performance and scalability",
        "Lead and review production-grade code",
        "Contribute to open-source or team projects",
      ],
    };
    const objectives =
      objectivesByLevel[course.level ?? ""] ?? objectivesByLevel["beginner"];

    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${course.title}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: #f3f4f6;
            min-height: 100vh;
            padding: 16px;
            color: #333;
          }
          .container {
            max-width: 600px;
            margin: 0 auto;
            background: white;
            border-radius: 20px;
            overflow: hidden;
            box-shadow: 0 8px 32px rgba(0,0,0,0.12);
          }
          .header {
            background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
            color: white;
            padding: 28px 20px 20px;
          }
          .level-badge {
            display: inline-block;
            background: rgba(255,255,255,0.2);
            border: 1px solid rgba(255,255,255,0.4);
            border-radius: 20px;
            padding: 4px 14px;
            font-size: 12px;
            font-weight: 700;
            letter-spacing: 0.5px;
            margin-bottom: 12px;
            color: ${levelColor === "#22c55e" ? "#bbf7d0" : levelColor === "#f97316" ? "#fed7aa" : "#fecaca"};
          }
          .header h1 { font-size: 22px; line-height: 1.35; margin-bottom: 14px; }
          .instructor-row {
            display: flex;
            align-items: center;
            gap: 10px;
            font-size: 14px;
            opacity: 0.92;
          }
          .thumbnail {
            width: 100%;
            height: 180px;
            object-fit: cover;
            display: block;
          }
          .stats {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            background: #4f46e5;
          }
          .stat {
            padding: 14px 8px;
            text-align: center;
            border-right: 1px solid rgba(255,255,255,0.15);
          }
          .stat:last-child { border-right: none; }
          .stat-val { font-size: 16px; font-weight: 800; color: white; }
          .stat-lbl { font-size: 10px; color: rgba(255,255,255,0.7); margin-top: 2px; text-transform: uppercase; }
          .content { padding: 24px 20px; }
          .section { margin-bottom: 24px; }
          .section-title {
            font-size: 17px;
            font-weight: 700;
            color: #1e1b4b;
            margin-bottom: 12px;
            display: flex;
            align-items: center;
            gap: 8px;
          }
          .section p { line-height: 1.75; color: #555; font-size: 15px; }
          .objective-list { list-style: none; padding: 0; }
          .objective-list li {
            padding: 9px 0 9px 28px;
            position: relative;
            color: #444;
            font-size: 14px;
            border-bottom: 1px solid #f0f0f0;
          }
          .objective-list li:last-child { border-bottom: none; }
          .objective-list li::before {
            content: "✓";
            position: absolute;
            left: 0;
            color: #4f46e5;
            font-weight: 700;
            font-size: 15px;
          }
          .progress-wrap { margin-top: 10px; }
          .progress-bar {
            width: 100%;
            height: 10px;
            background: #e5e7eb;
            border-radius: 999px;
            overflow: hidden;
          }
          .progress-fill {
            height: 100%;
            background: linear-gradient(90deg, #4f46e5, #7c3aed);
            width: ${progress}%;
            border-radius: 999px;
            transition: width 1s ease;
          }
          .progress-label { font-size: 13px; color: #6b7280; margin-top: 6px; }
          .module-list { list-style: none; padding: 0; counter-reset: module; }
          .module-list li {
            counter-increment: module;
            padding: 11px 12px 11px 44px;
            position: relative;
            border-bottom: 1px solid #f3f4f6;
            font-size: 14px;
            color: #374151;
          }
          .module-list li:last-child { border-bottom: none; }
          .module-list li::before {
            content: counter(module);
            position: absolute;
            left: 12px;
            top: 50%;
            transform: translateY(-50%);
            width: 24px;
            height: 24px;
            background: #ede9fe;
            color: #4f46e5;
            border-radius: 50%;
            font-weight: 700;
            font-size: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            text-align: center;
            line-height: 24px;
          }
          .meta-row {
            display: flex;
            gap: 10px;
            flex-wrap: wrap;
            margin-bottom: 20px;
          }
          .meta-chip {
            background: #f3f4f6;
            border-radius: 20px;
            padding: 5px 14px;
            font-size: 13px;
            color: #4b5563;
            font-weight: 500;
          }
          .btn-group { display: flex; gap: 10px; margin-top: 4px; }
          button {
            flex: 1;
            padding: 14px;
            border: none;
            border-radius: 12px;
            font-size: 15px;
            font-weight: 700;
            cursor: pointer;
          }
          .btn-primary { background: linear-gradient(135deg, #4f46e5, #7c3aed); color: white; }
          .btn-secondary { background: #f3f4f6; color: #4f46e5; border: 2px solid #c7d2fe; }
          .footer {
            background: #f9fafb;
            padding: 16px 20px;
            text-align: center;
            color: #9ca3af;
            font-size: 12px;
            border-top: 1px solid #f0f0f0;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="level-badge">${levelLabel}</div>
            <h1>${course.title}</h1>
            <div class="instructor-row">
              ${instructorImg}
              <span>${instructorName}</span>
            </div>
          </div>

          ${course.thumbnail ? `<img class="thumbnail" src="${course.thumbnail}" alt="${course.title}" />` : ""}

          <div class="stats">
            <div class="stat">
              <div class="stat-val">⭐ ${course.rating.toFixed(1)}</div>
              <div class="stat-lbl">Rating</div>
            </div>
            <div class="stat">
              <div class="stat-val">${studentsLabel}</div>
              <div class="stat-lbl">Students</div>
            </div>
            <div class="stat">
              <div class="stat-val">${durationLabel}</div>
              <div class="stat-lbl">Duration</div>
            </div>
            <div class="stat">
              <div class="stat-val">${priceLabel}</div>
              <div class="stat-lbl">Price</div>
            </div>
          </div>

          <div class="content">
            <div class="meta-row">
              <span class="meta-chip">📚 ${levelLabel}</span>
              ${course.duration ? `<span class="meta-chip">⏱ ${course.duration}</span>` : ""}
              <span class="meta-chip">🌐 English</span>
              <span class="meta-chip">📜 Certificate</span>
            </div>

            <div class="section">
              <div class="section-title">📖 Course Overview</div>
              <p>${course.description}</p>
            </div>

            <div class="section">
              <div class="section-title">🎯 What You'll Learn</div>
              <ul class="objective-list">
                ${objectives.map((o) => `<li>${o}</li>`).join("")}
              </ul>
            </div>

            <div class="section">
              <div class="section-title">📊 Your Progress</div>
              <div class="progress-wrap">
                <div class="progress-bar"><div class="progress-fill"></div></div>
                <div class="progress-label">${progressLabel}</div>
              </div>
            </div>

            <div class="section">
              <div class="section-title">📚 Course Modules</div>
              <ul class="module-list">
                <li><strong>Getting Started</strong> — Overview &amp; setup</li>
                <li><strong>Core Concepts</strong> — Foundational knowledge</li>
                <li><strong>Hands-on Practice</strong> — Guided exercises</li>
                <li><strong>Real-world Project</strong> — Apply what you learned</li>
                <li><strong>Review &amp; Certification</strong> — Final assessment</li>
              </ul>
            </div>

            <div class="btn-group">
              <button class="btn-primary" onclick="sendMessage('continue')">▶️ ${progress > 0 ? "Continue" : "Start"} Learning</button>
              <button class="btn-secondary" onclick="sendMessage('bookmark')">🔖 Bookmark</button>
            </div>
          </div>

          <div class="footer">
            <p>${instructorName} · ${levelLabel} · ${durationLabel}</p>
          </div>
        </div>

        <script>
          function sendMessage(action) {
            if (window.ReactNativeWebView) {
              window.ReactNativeWebView.postMessage(JSON.stringify({
                action: action,
                courseId: '${course.id}',
                timestamp: new Date().toISOString()
              }));
            }
          }
          window.addEventListener('message', function(event) {
            try {
              var msg = JSON.parse(event.data);
              if (msg.progress !== undefined) {
                document.querySelector('.progress-fill').style.width = msg.progress + '%';
                document.querySelector('.progress-label').textContent = msg.progress + '% complete';
              }
            } catch(e) {}
          });
        </script>
      </body>
      </html>
    `;
  }, [course]);

  /**
   * Handle WebView message
   */
  const handleWebViewMessage = useCallback((event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);

      if (data.action === "continue" || data.action === "bookmark") {
        // Native actions handled by buttons above the webview
      }
    } catch {
      // Ignore malformed messages
    }
  }, []);

  /**
   * Handle WebView load
   */
  const handleWebViewLoad = useCallback(() => {
    setIsLoading(false);
    setError(null);
  }, []);

  /**
   * Handle WebView error
   */
  const handleWebViewError = useCallback((syntheticEvent: any) => {
    const { nativeEvent } = syntheticEvent;
    setError(nativeEvent.description || "Failed to load content");
    setIsLoading(false);
  }, []);

  if (!course) {
    return (
      <SafeAreaView
        style={{ flex: 1, backgroundColor: "#ffffff" }}
        className="items-center justify-center"
      >
        <Text className="text-gray-600 text-center px-4">
          Course not found. Please go back and try again.
        </Text>
        <TouchableOpacity
          onPress={() => router.back()}
          className="mt-4 bg-indigo-600 rounded-lg px-6 py-2"
        >
          <Text className="text-white font-semibold">Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#ffffff" }}>
      <OfflineBanner />

      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-gray-200">
        <TouchableOpacity
          onPress={() => router.back()}
          className="flex-row items-center"
        >
          <Text className="text-lg mr-2">←</Text>
          <Text className="text-gray-900 font-semibold">Back</Text>
        </TouchableOpacity>
        <Text
          className="text-gray-600 text-sm flex-1 text-center mx-4"
          numberOfLines={1}
        >
          {course.title}
        </Text>
        <View className="w-8" />
      </View>

      {/* WebView */}
      <View style={{ flex: 1 }}>
        {isLoading && (
          <View className="absolute inset-0 bg-white items-center justify-center z-10">
            <ActivityIndicator size="large" color="#6366f1" />
            <Text className="mt-4 text-gray-600">
              Loading course content...
            </Text>
          </View>
        )}

        {error && (
          <View className="absolute inset-0 bg-white items-center justify-center z-10">
            <Text className="text-4xl mb-4">⚠️</Text>
            <Text className="text-gray-900 font-bold mb-2">
              Failed to load content
            </Text>
            <Text className="text-gray-600 text-center px-4 mb-4">{error}</Text>
            <TouchableOpacity
              onPress={() => setIsLoading(true)}
              className="bg-indigo-600 rounded-lg px-6 py-2"
            >
              <Text className="text-white font-semibold">Try Again</Text>
            </TouchableOpacity>
          </View>
        )}

        <WebView
          source={{ html: generateHTML(), baseUrl: "" }}
          originWhitelist={["*"]}
          injectedJavaScript={`
            // Inject course context from Native — bidirectional communication header
            window.__COURSE_CONTEXT__ = ${JSON.stringify({
              id: course.id,
              title: course.title,
              level: course.level,
              progress: course.progress ?? 0,
              instructorName: `${course.instructor.firstName} ${course.instructor.lastName}`,
              platform: "mini-lms-native",
            })};
            true;
          `}
          onMessage={handleWebViewMessage}
          onLoad={handleWebViewLoad}
          onError={handleWebViewError}
          scalesPageToFit
          scrollEnabled
          javaScriptEnabled
          startInLoadingState
          renderLoading={() => <View />}
          style={{ flex: 1, backgroundColor: "white" }}
        />
      </View>
    </SafeAreaView>
  );
}

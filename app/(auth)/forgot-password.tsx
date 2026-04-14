import { useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AuthButton } from "@components/AuthButton";
import { AuthInput } from "@components/AuthInput";
import { LoadingOverlay } from "@components/LoadingOverlay";
import { useAuthStore } from "@store/authStore";
import { snackbar } from "@store/snackbarStore";

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const { forgotPassword, isLoading } = useAuthStore();
  const insets = useSafeAreaInsets();

  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = useCallback(async () => {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed) {
      setEmailError("Email is required");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setEmailError("Invalid email format");
      return;
    }
    setEmailError("");

    const success = await forgotPassword(trimmed);
    if (success) {
      setSent(true);
      snackbar.success("Reset email sent! Check your inbox.");
    } else {
      const storeError = useAuthStore.getState().error;
      snackbar.error(
        storeError || "Failed to send reset email. Please try again.",
      );
    }
  }, [email, forgotPassword]);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1, backgroundColor: "#fff" }}
    >
      <LoadingOverlay visible={isLoading} message="Sending reset email..." />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          flexGrow: 1,
          paddingTop: Platform.OS === "ios" ? 8 : 16,
          paddingBottom: insets.bottom + 24,
          paddingHorizontal: 24,
        }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Back button */}
        <TouchableOpacity
          onPress={() => router.back()}
          style={{ marginBottom: 32, alignSelf: "flex-start" }}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text className="text-indigo-600 font-semibold text-base">
            ← Back to Login
          </Text>
        </TouchableOpacity>

        {/* Title */}
        <Text className="text-3xl font-black text-gray-900 mb-2">
          Forgot Password?
        </Text>
        <Text className="text-gray-500 text-base mb-8">
          Enter your email and we'll send you a reset link.
        </Text>

        {sent ? (
          /* Success state */
          <View className="bg-green-50 border border-green-200 rounded-2xl p-6 items-center">
            <Text style={{ fontSize: 48, marginBottom: 12 }}>📬</Text>
            <Text className="text-green-800 font-bold text-lg text-center mb-2">
              Email Sent!
            </Text>
            <Text className="text-green-700 text-sm text-center leading-5">
              Check your inbox for the password reset link. It may take a few
              minutes.
            </Text>
            <TouchableOpacity
              onPress={() => router.back()}
              className="mt-6 bg-indigo-600 rounded-xl px-8 py-3"
              activeOpacity={0.8}
            >
              <Text className="text-white font-bold text-base">
                Back to Login
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          /* Form */
          <>
            <AuthInput
              label="Email"
              value={email}
              onChangeText={(t) => {
                setEmail(t);
                setEmailError("");
              }}
              placeholder="Enter your registered email"
              keyboardType="email-address"
              error={emailError}
              returnKeyType="send"
              onSubmitEditing={handleSubmit}
              editable={!isLoading}
            />

            <AuthButton
              label="Send Reset Link"
              loadingLabel="Sending..."
              onPress={handleSubmit}
              loading={isLoading}
            />
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

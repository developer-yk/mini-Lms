import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { useAuth } from "@/hooks";
import { AuthButton } from "@components/AuthButton";
import { AuthInput } from "@components/AuthInput";
import { LoadingOverlay } from "@components/LoadingOverlay";
import { biometricService } from "@services/biometricService";
import { useAuthStore } from "@store/authStore";
import { snackbar } from "@store/snackbarStore";
import { validators } from "@utils/index";

export default function LoginScreen() {
  const router = useRouter();
  const { login, isLoading, clearError } = useAuth();
  const { biometricLogin, isBiometricAvailable } = useAuthStore();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricIcon, setBiometricIcon] = useState("👆");
  const [biometricLabel, setBiometricLabel] = useState("Biometrics");

  useEffect(() => {
    isBiometricAvailable().then((available) => {
      setBiometricAvailable(available);
      if (available) {
        biometricService.getBiometricIcon().then(setBiometricIcon);
        biometricService.getBiometricLabel().then(setBiometricLabel);
      }
    });
  }, []);

  const handleValidation = useCallback(() => {
    const validation = validators.validateLoginForm(email, password);
    if (!validation.isValid) {
      const errorMap: Record<string, string> = {};
      validation.errors.forEach((err) => {
        errorMap[err.field] = err.message;
      });
      setErrors(errorMap);
      return false;
    }
    setErrors({});
    return true;
  }, [email, password]);

  const handleLogin = useCallback(async () => {
    if (!handleValidation()) return;
    try {
      const success = await login(email, password);
      if (success) {
        snackbar.success("Welcome back!");
      } else {
        const storeError = useAuthStore.getState().error;
        snackbar.error(
          storeError || "Invalid email or password. Please try again.",
        );
      }
    } catch {
      snackbar.error("Something went wrong. Please try again.");
    }
  }, [email, password, handleValidation, login]);

  const handleBiometricLogin = useCallback(async () => {
    const success = await biometricLogin();
    if (!success) {
      snackbar.error("Biometric authentication failed. Use your password.");
    }
  }, [biometricLogin]);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1, backgroundColor: "#fff" }}
    >
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          flexGrow: 1,
          paddingHorizontal: 24,
          paddingBottom: 24,
        }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View className="pt-12 pb-8">
          <Text
            className="text-4xl font-black text-indigo-600 mb-2"
            accessibilityRole="header"
          >
            📚 Mini LMS
          </Text>
          <Text className="text-gray-600 text-base">
            Welcome back to your learning journey
          </Text>
        </View>

        {/* Form */}
        <AuthInput
          label="Email"
          value={email}
          onChangeText={(t) => {
            setEmail(t);
            clearError();
          }}
          placeholder="Enter your email"
          keyboardType="email-address"
          error={errors.email}
          returnKeyType="next"
          editable={!isLoading}
        />
        <AuthInput
          label="Password"
          value={password}
          onChangeText={(t) => {
            setPassword(t);
            clearError();
          }}
          placeholder="Enter your password"
          isPassword
          error={errors.password}
          returnKeyType="done"
          onSubmitEditing={handleLogin}
          editable={!isLoading}
        />

        {/* Forgot Password */}
        <TouchableOpacity
          onPress={() => router.push("forgot-password")}
          className="mb-6"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityLabel="Forgot password"
          accessibilityRole="button"
        >
          <Text className="text-indigo-600 font-semibold text-sm">
            Forgot Password?
          </Text>
        </TouchableOpacity>

        <AuthButton
          label="Login"
          loadingLabel="Logging in..."
          onPress={handleLogin}
          loading={isLoading}
        />

        {/* Biometric Login */}
        {biometricAvailable && (
          <TouchableOpacity
            onPress={handleBiometricLogin}
            disabled={isLoading}
            accessibilityLabel={`Sign in with ${biometricLabel}`}
            accessibilityRole="button"
            className="mt-4 border-2 border-indigo-200 rounded-xl items-center flex-row justify-center"
            style={{ paddingVertical: 14 }}
            activeOpacity={0.8}
          >
            <Text style={{ fontSize: 22, marginRight: 8 }}>
              {biometricIcon}
            </Text>
            <Text className="text-indigo-600 font-bold text-base">
              Sign in with {biometricLabel}
            </Text>
          </TouchableOpacity>
        )}

        {/* Register link */}
        <View className="flex-row items-center justify-center mt-6">
          <Text className="text-gray-600">Don't have an account? </Text>
          <TouchableOpacity
            onPress={() => router.replace("register")}
            accessibilityLabel="Go to register"
            accessibilityRole="button"
          >
            <Text className="text-indigo-600 font-bold">Register</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <LoadingOverlay visible={isLoading} message="Logging in..." />
    </KeyboardAvoidingView>
  );
}

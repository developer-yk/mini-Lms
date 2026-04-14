import { useAuth } from "@/hooks";
import { AuthButton } from "@components/AuthButton";
import { AuthInput } from "@components/AuthInput";
import { LoadingOverlay } from "@components/LoadingOverlay";
import { useAuthStore } from "@store/authStore";
import { snackbar } from "@store/snackbarStore";
import { validators } from "@utils/index";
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

export default function RegisterScreen() {
  const router = useRouter();
  const { register, isLoading, clearError } = useAuth();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleValidation = useCallback(() => {
    const validation = validators.validateRegistrationForm(
      username,
      email,
      password,
      confirmPassword,
    );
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
  }, [username, email, password, confirmPassword]);

  const handleRegister = useCallback(async () => {
    if (!handleValidation()) return;
    try {
      const success = await register(username, email, password);
      if (success) {
        snackbar.success("Account created successfully! Welcome aboard.");
      } else {
        const storeError = useAuthStore.getState().error;
        snackbar.error(storeError || "Registration failed. Please try again.");
      }
    } catch {
      snackbar.error("Something went wrong. Please try again.");
    }
  }, [username, email, password, handleValidation, register]);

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
        <View className="pt-12 pb-6">
          <Text className="text-4xl font-black text-indigo-600 mb-2">
            Create Account
          </Text>
          <Text className="text-gray-600 text-base">
            Start your learning adventure today
          </Text>
        </View>

        <AuthInput
          label="Username"
          value={username}
          onChangeText={(t) => {
            setUsername(t);
            clearError();
          }}
          placeholder="Choose a username"
          error={errors.username}
          returnKeyType="next"
          editable={!isLoading}
        />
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
          placeholder="At least 8 characters"
          isPassword
          error={errors.password}
          hint="Must include uppercase, lowercase, and number"
          returnKeyType="next"
          editable={!isLoading}
        />
        <AuthInput
          label="Confirm Password"
          value={confirmPassword}
          onChangeText={(t) => {
            setConfirmPassword(t);
            clearError();
          }}
          placeholder="Confirm your password"
          isPassword
          error={errors.confirmPassword}
          returnKeyType="done"
          onSubmitEditing={handleRegister}
          editable={!isLoading}
        />

        <AuthButton
          label="Create Account"
          loadingLabel="Creating Account..."
          onPress={handleRegister}
          loading={isLoading}
          style={{ marginTop: 8 }}
        />

        {/* Login link */}
        <View className="flex-row items-center justify-center mt-6">
          <Text className="text-gray-600">Already have an account? </Text>
          <TouchableOpacity onPress={() => router.replace("login")}>
            <Text className="text-indigo-600 font-bold">Login</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <LoadingOverlay visible={isLoading} message="Creating account..." />
    </KeyboardAvoidingView>
  );
}

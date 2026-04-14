import { captureError } from "@services/sentryService";
import React, { PropsWithChildren, ReactNode } from "react";
import { Text, TouchableOpacity, View } from "react-native";

/**
 * ErrorBoundary Component
 * Catches React errors and displays error UI
 * Prevents white screen crashes
 */

interface ErrorBoundaryProps extends PropsWithChildren {
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    captureError(error, {
      componentStack: errorInfo.componentStack ?? undefined,
    });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <View className="flex-1 bg-white justify-center items-center p-6">
            <Text className="text-4xl mb-4">⚠️</Text>
            <Text className="text-xl font-bold text-red-600 text-center mb-2">
              Something went wrong
            </Text>
            <Text className="text-gray-600 text-center mb-6">
              {this.state.error?.message || "An unexpected error occurred"}
            </Text>
            <TouchableOpacity
              onPress={this.handleReset}
              className="bg-indigo-600 rounded-lg px-6 py-3"
            >
              <Text className="text-white font-semibold">Try Again</Text>
            </TouchableOpacity>
          </View>
        )
      );
    }

    return this.props.children;
  }
}

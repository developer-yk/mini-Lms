import * as LocalAuthentication from "expo-local-authentication";

export type BiometricType = "fingerprint" | "facial" | "iris" | "none";

class BiometricService {
  /**
   * Check if device hardware supports biometrics
   */
  async isSupported(): Promise<boolean> {
    try {
      return await LocalAuthentication.hasHardwareAsync();
    } catch {
      return false;
    }
  }

  /**
   * Check if the user has enrolled biometrics (Face ID / fingerprint saved)
   */
  async isEnrolled(): Promise<boolean> {
    try {
      return await LocalAuthentication.isEnrolledAsync();
    } catch {
      return false;
    }
  }

  /**
   * Get the type of biometric available on this device
   */
  async getBiometricType(): Promise<BiometricType> {
    try {
      const types =
        await LocalAuthentication.supportedAuthenticationTypesAsync();
      if (
        types.includes(
          LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION,
        )
      ) {
        return "facial";
      }
      if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
        return "fingerprint";
      }
      if (types.includes(LocalAuthentication.AuthenticationType.IRIS)) {
        return "iris";
      }
      return "none";
    } catch {
      return "none";
    }
  }

  /**
   * Returns true if the device supports AND has enrolled biometrics
   */
  async isAvailable(): Promise<boolean> {
    const [supported, enrolled] = await Promise.all([
      this.isSupported(),
      this.isEnrolled(),
    ]);
    return supported && enrolled;
  }

  /**
   * Prompt the user to authenticate with biometrics.
   * Returns true on success.
   */
  async authenticate(
    reason = "Authenticate to access Mini LMS",
  ): Promise<boolean> {
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: reason,
        fallbackLabel: "Use Password",
        cancelLabel: "Cancel",
        disableDeviceFallback: false,
      });
      return result.success;
    } catch {
      return false;
    }
  }

  /**
   * Get a human-readable label for the available biometric type
   */
  async getBiometricLabel(): Promise<string> {
    const type = await this.getBiometricType();
    switch (type) {
      case "facial":
        return "Face ID";
      case "fingerprint":
        return "Fingerprint";
      case "iris":
        return "Iris";
      default:
        return "Biometrics";
    }
  }

  /**
   * Get the appropriate emoji icon for the biometric type
   */
  async getBiometricIcon(): Promise<string> {
    const type = await this.getBiometricType();
    switch (type) {
      case "facial":
        return "🔓";
      case "fingerprint":
        return "👆";
      case "iris":
        return "👁️";
      default:
        return "🔒";
    }
  }
}

export const biometricService = new BiometricService();

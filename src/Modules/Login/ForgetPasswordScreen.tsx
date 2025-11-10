import React, { useState, useEffect, useRef } from "react";
import {
  StyleSheet,
  View,
  TextInput,
  TouchableOpacity,
  Image,
} from "react-native";
import MyText from "../../components/Mytext";
import { COLORS } from "../../Constant/Colors";
import adjust from "../../hooks/adjust";
import { IMAGES_PATH } from "../../Constant/ImagesPath";
import Header from "../../components/Header";
import axios from "axios";
import { useNavigation, CommonActions } from "@react-navigation/native";
import { SCREEN_NAMES } from "../../Constant/Screennames";
import { Services } from "../../Constant/Services";
import { showToast } from "../../utils/show-toast";
import CustomLoader from "../../components/CustomLoader";

const ForgetPasswordScreen = () => {
  const [step, setStep] = useState(1); // 1=email, 2=verify, 3=new password
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [userId, setUserId] = useState(""); 
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(0); // initially 0
  const [resendCount, setResendCount] = useState(0); // track resend times

  const navigation = useNavigation();
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // ---------------- TIMER ----------------
  useEffect(() => {
    if (timer > 0) {
      timerRef.current = setTimeout(() => setTimer((t) => t - 1), 1000);
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [timer]);

  const startTimer = () => {
    if (resendCount === 0) {
      setTimer(30); // first time
    } else {
      setTimer(60); // from second time onwards
    }
    setResendCount((c) => c + 1);
  };

  // ---------------- API CALLS ----------------
  const hitResetPasswordAPI = async (email: string) => {
    return await axios.post(Services.RESET_PASSWORD, { userName: email });
  };

  const hitVerifyCodeAPI = async (email: string, code: string) => {
    return await axios.post(Services.VERIFY_RESET_PASSWORD, {
      username: email,
      code: Number(code),
    });
  };

  const Resendcode = async (email: string) => {
    return await axios.post(Services.RESEND_VERIFICATION_CODE, {
      userName: email,
    });
  };

  const hitConfirmPasswordAPI = async (userId: string, password: string) => {
    return await axios.post(Services.CHANGE_PASSWORD, {
      userId: userId,
      password: password,
    });
  };

  // ---------- helper to decide real success ----------
  const isApiSuccess = (resData: any) => {
    if (!resData) return false;
    const explicitSuccess =
      resData?.success === true ||
      String(resData?.status).toLowerCase() === "success" ||
      resData?.message?.messageTypeId === "Success";
    const dataStr =
      typeof resData?.data === "string" ? resData.data.toLowerCase() : "";
    const negativePatterns = [
      "incorrect",
      "invalid",
      "failed",
      "not found",
      "error",
      "does not exist",
      "already",
      "wrong",
    ];
    const hasNegative = negativePatterns.some((p) => dataStr.includes(p));
    return explicitSuccess && !hasNegative;
  };

  // ---------------- HANDLER ----------------
  const handleAction = async () => {
    if (!validateInputs()) return;
    setLoading(true);
    try {
      if (step === 1) {
        const res = await hitResetPasswordAPI(email);
        if (isApiSuccess(res.data)) {
          setStep(2);
          startTimer(); // start timer after sending code
          showToast(res.data?.data || "Verification code sent to your email");
        } else {
          showToast(res.data?.data || res.data?.message?.title || "Failed to send reset email");
        }
      } else if (step === 2) {
        const res = await hitVerifyCodeAPI(email, code);
        const responseData = res.data?.data;
        const isUUID = typeof responseData === "string" && /^[0-9a-fA-F-]{36}$/.test(responseData);
        if (res.data?.message?.messageTypeId === "Success" && isUUID) {
          setUserId(responseData);
          setStep(3);
          showToast("Code verified successfully");
        } else {
          showToast(responseData || "Invalid verification code");
        }
      } else if (step === 3) {
        const res = await hitConfirmPasswordAPI(userId, newPassword);
        if (isApiSuccess(res.data)) {
          showToast(res.data?.data || "Password updated successfully");
          navigation.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{ name: SCREEN_NAMES.LANDING_SCREEN }],
            })
          );
        } else {
          showToast(res.data?.data || res.data?.message?.title || "Failed to update password");
        }
      }
    } catch (err: any) {
      console.error("ForgetPassword API error:", err?.response?.data || err.message);
      showToast(err?.response?.data?.data || err?.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // ---------------- VALIDATION ----------------
  const validateInputs = () => {
    if (step === 1) {
      if (!email.trim()) {
        showToast("Email is required");
        return false;
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        showToast("Enter a valid email address");
        return false;
      }
    } else if (step === 2) {
      if (!code.trim()) {
        showToast("Verification code is required");
        return false;
      }
      if (!/^\d{4}$/.test(code)) {
        showToast("Code must be a 4 digit number");
        return false;
      }
    } else if (step === 3) {
      if (!newPassword.trim()) {
        showToast("Password is required");
        return false;
      }
      if (newPassword.length < 8) {
        showToast("Password must be at least 8 characters long");
        return false;
      }
    }
    return true;
  };

  return (
    <View style={styles.container}>
      <CustomLoader visible={loading} />
      <Header
        title="Reset Password"
        onPress={() => navigation.goBack()}
        iconSource={IMAGES_PATH.BackIcon}
      />
      <Image source={IMAGES_PATH.MessageIcon} style={styles.icon} resizeMode="contain" />

      {step === 1 && (
        <>
          <MyText h6 color={COLORS.textcolor} style={styles.label}>E-mail</MyText>
          <TextInput
            style={styles.input}
            placeholder="somebody21@gmail.com"
            placeholderTextColor={COLORS.gray}
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />
        </>
      )}

      {step === 2 && (
        <>
          <MyText h6 color={COLORS.textcolor} style={styles.label}>Verification Code</MyText>
          <TextInput
            style={styles.input}
            placeholder="Enter code"
            placeholderTextColor={COLORS.gray}
            keyboardType="number-pad"
            value={code}
            onChangeText={setCode}
          />

          <TouchableOpacity
            disabled={timer > 0}
            onPress={async () => {
              try {
                await Resendcode(email);
                startTimer(); // restart timer
                showToast("Verification code resent");
              } catch {
                showToast("Failed to resend code");
              }
            }}
          >
            <MyText h6 color={COLORS.textcolor} style={styles.resendtext}>
              {timer > 0 ? `Resend in ${timer}s` : "Resend Code"}
            </MyText>
          </TouchableOpacity>
        </>
      )}

      {step === 3 && (
        <>
          <MyText h6 color={COLORS.textcolor} style={styles.label}>New Password</MyText>
          <TextInput
            style={styles.input}
            placeholder="Enter new password"
            placeholderTextColor={COLORS.gray}
            secureTextEntry
            value={newPassword}
            onChangeText={setNewPassword}
          />
        </>
      )}

      <TouchableOpacity style={styles.button} onPress={handleAction} disabled={loading}>
        <MyText h6 bold color={COLORS.white}>
          {step === 1 ? "Reset Password" : step === 2 ? "Verify" : "Confirm New Password"}
        </MyText>
      </TouchableOpacity>
    </View>
  );
};

// styles same as before...
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.screenbackgroundcolor,
    padding: adjust(20),
    alignItems: "center",
  },
  icon: {
    width: adjust(100),
    height: adjust(100),
    marginVertical: adjust(30),
  },
  label: {
    alignSelf: "flex-start",
    marginBottom: adjust(5),
  },
  input: {
    width: "100%",
    height: adjust(40),
    borderWidth: 1,
    borderColor: COLORS.backgroundcolor,
    borderRadius: adjust(8),
    paddingHorizontal: adjust(10),
    marginBottom: adjust(20),
  },
  button: {
    width: "100%",
    backgroundColor: COLORS.backgroundcolor,
    height: adjust(40),
    borderRadius: adjust(10),
    justifyContent: "center",
    alignItems: "center",
    marginBottom: adjust(20),
  },
  resendtext:{
  marginBottom:adjust(8)
  }
});

export default ForgetPasswordScreen;

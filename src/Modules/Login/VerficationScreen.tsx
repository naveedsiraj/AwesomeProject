import React, { useState } from "react";
import { StyleSheet, View, TextInput, TouchableOpacity } from "react-native";
import MyText from "../../components/Mytext";
import { COLORS } from "../../Constant/Colors";
import adjust from "../../hooks/adjust";
import { useNavigation, useRoute } from "@react-navigation/native";
import { SCREEN_NAMES } from "../../Constant/Screennames";
import axios from "axios";
import { showToast } from "../../utils/show-toast"; // ✅ your toast util
import { Services } from "../../Constant/Services"; // ✅ add VERIFY endpoint in your Services
import CustomLoader from "../../components/CustomLoader";

const VerificationScreen = () => {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [verified, setVerified] = useState(false); // ✅ track verification state
  const { navigate }: any = useNavigation();
  const route = useRoute<any>();
  const { username } = route.params || {};

const handleConfirm = async () => {
  if (code.length !== 4) {
    showToast("Please enter the 4-digit code.");
    return;
  }

  try {
    setLoading(true);
    const payload = `${username}?${code}`;
    const res = await axios.post(Services.VERIFY_ENDPOINT, { providedString: payload });

    console.log("✅ Verification Response:", res.data);

    if (res.data?.data === "Email Successfuly Verified") {
      showToast("Verification successful!");
      
      // ✅ navigate directly to AccountSuccessScreen
      navigate(SCREEN_NAMES.ACCOUNTSUCCESS_SCREEN);
    } else {
      showToast(res.data?.data || "❌ Verification Error");
    }
  } catch (error: any) {
    console.log("❌ Verification Error:", error?.response?.data || error.message);

    const errorMessage =
      error?.response?.data?.message ||
      error?.message ||
      "Verification failed.";
    showToast(errorMessage);
  } finally {
    setLoading(false);
  }
};


  return (
    <View style={styles.container}>
      <CustomLoader visible={loading} />

      {/* Title */}
      <MyText h4 bold color={COLORS.textcolor} style={styles.title}>
        Verify Your Email
      </MyText>

      {/* Subtitle */}
      <MyText p color={COLORS.textcolor} style={styles.subtitle}>
        We've sent a 4-digit code to your e-mail. {"\n"}Please enter it.
      </MyText>

      {/* Code Input */}
      <TextInput
        style={styles.input}
        placeholder="Enter code"
        placeholderTextColor={COLORS.gray}
        value={code}
        onChangeText={setCode}
        keyboardType="numeric"
        maxLength={4}
        textAlign="center" // ✅ keep digits in center
      />

      {/* Confirm / Sign In Button */}
      <TouchableOpacity
        style={styles.button}
        onPress={handleConfirm}
        disabled={loading}
      >
        <MyText h6 bold color={COLORS.white}>
          {verified ? "Sign In" : "Confirm"}
        </MyText>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.screenbackgroundcolor,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: adjust(20),
    },
    title: {
        marginBottom: adjust(10),
    },
    subtitle: {
        textAlign: "center",
        marginBottom: adjust(20),
        lineHeight: adjust(18),
    },
    input: {
        borderWidth: 1,
        borderColor: COLORS.mainButtonscolor,
        borderRadius: adjust(8),
        width: "100%",
        padding: adjust(12),
        fontSize: adjust(16),
        textAlign: "center",
        marginBottom: adjust(20),
        backgroundColor: COLORS.white,
    },
    button: {
        backgroundColor: COLORS.mainButtonscolor,
        width: "100%",
        height: adjust(40),
        borderRadius: adjust(8),
        alignItems: "center",
        justifyContent: "center",
        marginBottom: adjust(15),
    },
    resend: {
        marginBottom: adjust(10),
    },
    timer: {
        textAlign: "center",
        marginTop: adjust(5),
    },
});

export default VerificationScreen;

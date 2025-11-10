// context/AuthContext.tsx
import React, { createContext, useContext, useState, useEffect, ReactNode, useRef } from "react";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { jwtDecode } from "jwt-decode";
import { Services } from "../Constant/Services";
import { showToast } from "../utils/show-toast";
import { useNavigation } from '@react-navigation/native';
import { SCREEN_NAMES } from "../Constant/Screennames";
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { LoginManager, AccessToken } from 'react-native-fbsdk-next';
import { appleAuth } from '@invertase/react-native-apple-authentication';
import { Platform } from "react-native";

// Types
interface DecodedToken {
  sub?: string;
  email?: string;
  exp?: number; // expiration (in seconds)
  nbf?: number;
  [key: string]: any;
}

interface Location {
  locationId: string;
  locationName: string;
  coordinates: string;
  defaultLocation: boolean;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

interface AuthContextType {
  user: any | null;
  userid: any | null;
  displayname: any | null;
  verificationCode: string | null;
  ishomeScreen: boolean | null;
  loading: boolean;
  islogin: boolean | null;
  signupuser: any | null;
  location: Location[] | null;
  isDataLoaded: boolean;

  setUser: (user: any | null) => void;
  setUserid: (userid: any | null) => void;
  setdisplayname: (user: any | null) => void;
  setsignupUser: (user: any | null) => void;
  setVerificationCode: (code: string | null) => void;
  setlocation: (location: Location[] | null) => void;
  setIshomeseern: (val: boolean | null) => void;
  setislogin: (val: boolean | null) => void;
  handleSignin: (email: string, password: string) => Promise<void>;
  handleLogout: () => Promise<void>;
  loginWithApple: () => Promise<void>;
  GoogleSignIn: () => Promise<void>;
  FacebookSignIn: () => Promise<void>;
  signup: (
    username: string,
    password: string,
    displayname: string,
    isManager: boolean
  ) => Promise<boolean>;
}


const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<any | null>(null);
  const [displayname, setdisplayname] = useState<any | null>(null);
  const [userid, setUserid] = useState<any | null>(null);
  const [signupuser, setsignupUser] = useState<any | null>(null);
  const [verificationCode, setVerificationCode] = useState<string | null>(null);
  const [ishomeScreen, setIshomeseern] = useState<boolean | null>(false);
  const [loading, setLoading] = useState(false);
  const [islogin, setislogin] = useState<boolean | null>(false);
  const [location, setLocationState] = useState<Location[] | null>(null);
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  const logoutTimer = useRef<NodeJS.Timeout | null>(null);
  const { navigate }: any = useNavigation();

  console.log("test-----------------------")

  console.log({
    userid,
    user,
    displayname,
    signupuser,
    verificationCode,
    ishomeScreen,
    loading,
    islogin,
    location,
    isDataLoaded
  })

  console.log("test-----------------------")

  const setlocation = async (newLocation: Location[] | null) => {
    try {
      setLocationState(newLocation);
      if (newLocation) {
        await AsyncStorage.setItem("user_location", JSON.stringify(newLocation));
        console.log("✅ Location saved to AsyncStorage:", newLocation);
      } else {
        await AsyncStorage.removeItem("user_location");
        console.log("🗑️ Location removed from AsyncStorage");
      }
    } catch (error) {
      console.log("❌ Error saving location to AsyncStorage:", error);
    }
  };

  const generateUUID = () => {
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, c => {
      const r = (Math.random() * 16) | 0;
      const v = c === "x" ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  };

  useEffect(() => {
    GoogleSignin.configure({
      webClientId: "930141267077-o74ro76vpjs059hv3klj64c95uei7165.apps.googleusercontent.com",
      offlineAccess: false,
    });
  }, []);

  // Helper: Start auto-logout timer
  const startLogoutTimer = (exp: number) => {
    const expiryTimeMs = exp * 1000; // exp is in seconds → convert to ms
    const currentTimeMs = Date.now();
    const timeUntilExpiry = expiryTimeMs - currentTimeMs;

    if (timeUntilExpiry <= 0) {
      showToast("Session expired. Please log in again.");
      handleLogout();
      return;
    }

    console.log(`⏳ Token will expire in: ${timeUntilExpiry / 1000}s`);

    // Clear old timer if any
    if (logoutTimer.current) clearTimeout(logoutTimer.current);

    // Set new timer
    logoutTimer.current = setTimeout(() => {
      console.log("🔴 Token expired, logging out...");
      showToast("Your session has expired. Please log in again.");
      handleLogout(true);
    }, timeUntilExpiry);
  };

  useEffect(() => {
    const loadStoredData = async () => {
      try {
        // 🔹 Load token and user data
        const storedToken = await AsyncStorage.getItem("auth_token");
        if (storedToken) {
          const decoded: DecodedToken = jwtDecode(storedToken);

          // ✅ Extract display name (2nd item in array if available)
          const rawName =
            decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"];
          const displayName =
            Array.isArray(rawName) && rawName.length > 1
              ? rawName[1]
              : typeof rawName === "string"
                ? rawName
                : "";

          // ✅ Assign `userid` directly from decoded
          setUser({
            ...decoded,
            displayName,
            userid: decoded.userid, // 👈 use existing userid
          });

          setdisplayname(displayName);

          if (decoded.exp) {
            startLogoutTimer(decoded.exp);
          }
        }

        // 🔹 Load location data
        const storedLocation = await AsyncStorage.getItem("user_location");
        if (storedLocation) {
          try {
            const parsedLocation = JSON.parse(storedLocation);
            setLocationState(parsedLocation);
            console.log("✅ Location loaded from AsyncStorage:", parsedLocation);
          } catch (parseError) {
            console.log("❌ Error parsing stored location:", parseError);
            await AsyncStorage.removeItem("user_location"); // Remove corrupted data
          }
        }
      } catch (error) {
        console.log("Error loading stored auth:", error);
      } finally {
        setIsDataLoaded(true); // 🔹 Always mark data as loaded
      }
    };

    loadStoredData();

    return () => {
      if (logoutTimer.current) clearTimeout(logoutTimer.current);
    };
  }, []);

  // 🔹 Login
  const handleSignin = async (email: string, password: string) => {
    if (!email || !password) {
      return showToast("Email and password are required.");
    }

    try {
      setLoading(true);



      const res = await axios.post(
        Services.SIGNIN_ENDPOINT,
        {
          username: email,
          password: password,
          loginWith: 4,
        },
        {
          headers: { "Content-Type": "application/json" },
        }
      );

      console.log("_____________response__________________");
      console.log(res.data);
      console.log("_____________response__________________");

      // ✅ Fix: token is inside res.data.data
      const accessToken =
        res.data?.data?.access_token ||
        res.data?.access_token ||
        res.data?.token;
      if (!accessToken) throw new Error("No token returned from server");

      // Save token in storage
      await AsyncStorage.setItem("auth_token", accessToken);

      // Decode token
      const decoded: DecodedToken = jwtDecode(accessToken);
      setUser(decoded);
      // ✅ Extract display name
      const rawName =
        decoded[
        "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"
        ];
      const displayName =
        Array.isArray(rawName) && rawName.length > 1
          ? rawName[1]
          : typeof rawName === "string"
            ? rawName
            : "";

      setdisplayname(displayName);

      // Auto logout when token expires
      if (decoded.exp) {
        startLogoutTimer(decoded.exp);
      }

      console.log("Login Success:", decoded);
      showToast("Login Successful!");
    } catch (error: any) {
      if (error.response) {
        console.log("Login Error: Server error:", error.response.data);
      } else if (error.request) {
        console.log("Login Error: No response received:", error.request);
      } else {
        console.log("Login Error: Axios config error:", error.message);
      }

      showToast(error?.response?.data?.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const signup = async (username: string, password: string, displayname: string, isManager: boolean) => {

    if (!username || !displayname || !password) {
      return showToast("Validation Error", "All fields are required.");
    }

    const roleid = generateUUID();

    console.log({ roleid });

    const payload = {
      username,
      password,
      displayname,
      roleid,
      isManager,
      loginWith: 4
    };

    try {
      setLoading(true);

      const res = await axios.post(Services.SIGNUP_ENDPOINT, payload, {
        headers: { "Content-Type": "application/json" },
      });

      console.log("Signup API Response:", res.data);

      if (res.status === 200) {
        if (res.data?.data === "User already exist please login") {
          showToast(res.data.data); // ✅ show backend message
          return; // ❌ stop navigation
        }
        showToast("Verification code send successfully!");
        setsignupUser(res.data);
        navigate(SCREEN_NAMES.VERIFICATION_SCREEN, { username });
      } else {
        showToast("Signup Failed", res.data.message || "Unable to create account.");
      }
    } catch (error: any) {
      console.error("Signup error:", error?.response?.data || error.message);
      showToast("Error", error?.response?.data?.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const GoogleSignIn = async () => {
    if (loading) return; // prevent double taps
    try {
      setLoading(true);

      // 1. Ensure Google Play Services are available
      await GoogleSignin.hasPlayServices();

      // 2. Sign in with Google
      const result: any = await GoogleSignin.signIn();
      console.log("Google Raw Result:", result);

      // 3. Extract email safely
      const email = result?.user?.email || result?.data?.user?.email;
      const username = result?.user?.name || result?.data?.user?.name

      console.log("Extracted full name :", email, username);

      if (!email) {
        showToast("Google login failed: No email found");
        return;
      }

      // 4. Send email to backend API
      const res = await axios.post(Services.SIGNIN_ENDPOINT, {
        username: email,
        loginWith: 1,
        displayName: username
      });


      console.log("_____________Google api response__________________");
      console.log(res.data);
      console.log("_____________Google api response__________________");

      // 5. Get token from backend
      const accessToken =
        res.data?.data?.access_token ||
        res.data?.access_token ||
        res.data?.token;



      if (!accessToken) throw new Error("No token returned from server");

      // 6. Save token in storage
      await AsyncStorage.setItem("auth_token", accessToken);

      // 7. Decode token
      const decoded: DecodedToken = jwtDecode(accessToken);
      setUser(decoded);


      // 8. Auto logout when token expires
      if (decoded.exp) {
        startLogoutTimer(decoded.exp);
      }

      console.log("Google Login Success:", decoded);
      showToast("Login with Google Successful!");
    } catch (error: any) {
      console.log("Google Sign-In Error:", error?.response?.data || error.message);
      showToast(error?.response?.data?.message || "Google Sign-In failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Add Facebook Sign-In function
  const FacebookSignIn = async () => {
    if (loading) return;
    try {
      setLoading(true);

      // 1. Login with Facebook
      const result = await LoginManager.logInWithPermissions(["public_profile"]);
      if (result.isCancelled) {
        showToast("Facebook login cancelled");
        return;
      }

      // 2. Get access token
      const data = await AccessToken.getCurrentAccessToken();
      if (!data?.accessToken) {
        throw new Error("No access token received");
      }

      const Accesstoken = data.accessToken;

      console.log("Facebook Access Token:", Accesstoken);

      // 3. Fetch user info from Graph API
      const response = await fetch(
        `https://graph.facebook.com/me?access_token=${data.accessToken}&fields=id,name,picture.type(large),gender,birthday`
      );

      const userInfo = await response.json();
      const { id, name } = userInfo;

      console.log("Facebook User Info:", id, name);

      // 4. Send access token to backend for verification
      const res = await axios.post(Services.SIGNIN_ENDPOINT, {
        username: Accesstoken,
        loginWith: 2, // Facebook
        displayName: Platform.OS === "ios" ? "unknown user" : name,
      });

      console.log("Facebook backend response:", res.data);

      // 5. Get token from backend
      const accessToken =
        res.data?.data?.access_token ||
        res.data?.access_token ||
        res.data?.token;

      if (!accessToken) throw new Error("No token returned from server");

      // 6. Save token in storage
      await AsyncStorage.setItem("auth_token", accessToken);

      // 7. Decode backend token (not Facebook token)
      const decoded: DecodedToken = jwtDecode(accessToken);
      setUser(decoded);

      // 8. Auto logout when token expires
      if (decoded.exp) {
        startLogoutTimer(decoded.exp);
      }

      console.log("Facebook Login Success:", decoded);
      showToast("Login with Facebook Successful!");
    } catch (error: any) {
      console.error("Facebook login error:", error);

      let errorMsg = "Facebook login failed";
      if (error?.message?.includes("app not active")) {
        errorMsg = "Facebook is temporarily unavailable. Try email signup instead!";
      }
      showToast(errorMsg);
    } finally {
      setLoading(false);
    }
  };



  const loginWithApple = async () => {
    if (loading) return;
    try {
      setLoading(true)

      const appleAuthRequestResponse = await appleAuth.performRequest({
        requestedOperation: appleAuth.Operation.LOGIN,
        requestedScopes: [appleAuth.Scope.EMAIL, appleAuth.Scope.FULL_NAME],
      });

      if (!appleAuthRequestResponse.identityToken) {
        console.warn('Apple login failed: no identity token');
        return null;
      }

      const { user } = appleAuthRequestResponse;

      console.log("auth user from apple", user)

      if (!user) {
        return showToast("Apple login failed: no identity token");
      }

      // 4. Send email to backend API
      const res = await axios.post(Services.SIGNIN_ENDPOINT, {
        username: user,
        loginWith: 3
      });

      console.log("apple response__________________");
      console.log(res.data);
      console.log("_____________Apple  response__________________");

      // 5. Get token from backend
      const accessToken =
        res.data?.data?.access_token ||
        res.data?.access_token ||
        res.data?.token;

      if (!accessToken) throw new Error("No token returned from server");


      // // 6. Save token in storage
      await AsyncStorage.setItem("auth_token", accessToken);

      // // 7. Decode token
      const decoded: DecodedToken = jwtDecode(accessToken);
      setUser(decoded);


      // // 8. Auto logout when token expires
      if (decoded.exp) {
        startLogoutTimer(decoded.exp);
      }

      console.log("Apple  Login Success:", decoded);
      showToast("Login with Apple Successful!");

    } catch (error) {
      console.error('Apple login error:', error);
      showToast("Apple login failed");
    } finally {
      setLoading(false);
    }
  }


  // 🔹 Logout
  const handleLogout = async (isExpired = false) => {
    try {
      await AsyncStorage.removeItem("auth_token");
      await AsyncStorage.removeItem("user_location");
      setUser(null);
      setLocationState(null);
      setsignupUser(null);


      if (logoutTimer.current) {
        clearTimeout(logoutTimer.current);
        logoutTimer.current = null;
      }


      if (isExpired) {
        showToast("Session expired. Logged out automatically.");
      } else {
        showToast("Logged out successfully.");
      }

    } catch (error) {

      console.log("Logout Error:", error);
    }
    finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userid,
        signupuser,
        verificationCode,
        ishomeScreen,
        loading,
        islogin,
        isDataLoaded, // 🔹 Add this missing property
        setUser,
        setsignupUser,
        setVerificationCode,
        setIshomeseern,
        handleSignin,
        handleLogout,
        setislogin,
        signup,
        GoogleSignIn,
        displayname,
        setdisplayname,
        setUserid,
        location,
        setlocation,
        FacebookSignIn,
        loginWithApple
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
import { OCRResult, OCRService } from "@/services/OCRService";
import { BlurView } from "expo-blur";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Haptics from "expo-haptics";
import * as ImageManipulator from "expo-image-manipulator";
import {
  AlertCircle,
  Camera,
  Image as ImageIcon,
  X,
  Zap,
} from "lucide-react-native";
import * as ImagePicker from "expo-image-picker";
import React, { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Dimensions, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { Dialog } from "../ui/Dialog";

interface OCRScannerProps {
  onScanComplete: (result: OCRResult) => void;
  onClose: () => void;
}

const { width, height } = Dimensions.get("window");

export const OCRScanner: React.FC<OCRScannerProps> = ({
  onScanComplete,
  onClose,
}) => {
  const [permission, requestPermission] = useCameraPermissions();
  const [isScanning, setIsScanning] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [showError, setShowError] = useState(false);
  const cameraRef = useRef<CameraView>(null);
  const [flash, setFlash] = useState<"off" | "on">("off");
  const scanLineY = useSharedValue(0);

  // Animation for the scanning line
  React.useEffect(() => {
    scanLineY.value = withRepeat(
      withSequence(
        withTiming(height * 0.4, { duration: 2000 }),
        withTiming(0, { duration: 2000 }),
      ),
      -1,
      true,
    );
  }, [scanLineY]);

  const animatedLineStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: scanLineY.value }],
    opacity: isScanning ? 1 : 0,
  }));

  const { t } = useTranslation();

  if (!permission) return <View />;
  if (!permission.granted) {
    return (
      <View
        style={styles.container}
        className="bg-slate-900 items-center justify-center p-10"
      >
        <Text className="text-white text-center mb-6 font-bold">
          {t("ocr.camera_permission_title")}
        </Text>
        <TouchableOpacity
          onPress={requestPermission}
          className="bg-blue-500 px-6 py-3 rounded-full"
        >
          <Text className="text-white font-black">
            {t("ocr.camera_permission_btn")}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  const processImage = async (uri: string) => {
    try {
      setIsScanning(true);
      setCapturedImage(uri);

      // Optimize image (resize to avoid huge uploads)
      const manipulated = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize: { width: 1200 } }],
        { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG },
      );

      console.log("Processing image:", manipulated.uri);
      const result = await OCRService.scanReceipt(manipulated.uri);
      console.log("OCR Result:", result);

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onScanComplete(result);
    } catch (error: any) {
      console.error("Processing Error Details:", error);
      setCapturedImage(null);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);

      const msg = error.message?.includes("Cloud Vision API")
        ? t("ocr.error_config")
        : t("ocr.error_unrecognized");

      setErrorMsg(msg);
      setShowError(true);
    } finally {
      setIsScanning(false);
    }
  };

  const takePicture = async () => {
    if (!cameraRef.current || isScanning) return;

    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.7,
        base64: false,
      });

      if (!photo) throw new Error("Could not take photo");
      await processImage(photo.uri);
    } catch (error: any) {
      console.error("Take Picture Error:", error);
    }
  };

  const pickImage = async () => {
    if (isScanning) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        quality: 0.7,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        await processImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error("Pick Image Error:", error);
    }
  };

  const toggleFlash = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setFlash((current) => (current === "off" ? "on" : "off"));
  };

  return (
    <View style={styles.container}>
      {!capturedImage ? (
        <CameraView
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          facing="back"
          enableTorch={flash === "on"}
        />
      ) : (
        <Image 
          source={{ uri: capturedImage }} 
          style={StyleSheet.absoluteFill} 
          resizeMode="cover"
        />
      )}

      {/* Overlay */}
      <View style={[styles.overlay, StyleSheet.absoluteFill]}>
        {/* Header */}
        <View className="flex-row justify-between items-center px-6 pt-12">
          <TouchableOpacity
            onPress={onClose}
            className="w-10 h-10 items-center justify-center rounded-full bg-black/40"
          >
            <X size={24} color="white" />
          </TouchableOpacity>
          <View className="bg-black/40 px-4 py-2 rounded-full border border-white/10">
            <Text className="text-white font-black text-xs uppercase tracking-widest">
              {t("ocr.scan_title")}
            </Text>
          </View>
          <View className="w-10" />
        </View>

        {/* Target Frame */}
        <View style={styles.frameContainer}>
          <View style={styles.frame}>
            <Animated.View style={[styles.scanLine, animatedLineStyle]} />
          </View>
          <Text className="text-white/60 text-center mt-6 font-bold text-xs">
            {t("ocr.scan_hint")}
          </Text>
        </View>

        {/* Footer Actions */}
        <BlurView intensity={30} style={styles.footer} tint="dark">
          <View className="flex-row justify-around items-center w-full px-10 pb-8">
            <TouchableOpacity
              onPress={pickImage}
              disabled={isScanning}
              className={`w-12 h-12 items-center justify-center rounded-full bg-white/10 ${isScanning ? "opacity-50" : ""}`}
            >
              <ImageIcon size={24} color="white" />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={takePicture}
              disabled={isScanning}
              style={styles.captureBtn}
              className={isScanning ? "opacity-50" : ""}
            >
              {isScanning ? (
                <ActivityIndicator color="#3B82F6" size="large" />
              ) : (
                <View className="w-16 h-16 rounded-full bg-blue-500 items-center justify-center border-4 border-white/20">
                  <Camera size={32} color="white" />
                </View>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={toggleFlash}
              disabled={isScanning}
              className={`w-12 h-12 items-center justify-center rounded-full ${flash === "on" ? "bg-yellow-500/80" : "bg-white/10"} ${isScanning ? "opacity-50" : ""}`}
            >
              <Zap size={24} color={flash === "on" ? "white" : "white"} />
            </TouchableOpacity>
          </View>
        </BlurView>

        {/* Scanning Progress Overlay */}
        {isScanning && (
          <View
            style={[StyleSheet.absoluteFill, styles.processingOverlay]}
            className="items-center justify-center"
          >
            <BlurView
              intensity={80}
              tint="dark"
              style={StyleSheet.absoluteFill}
            />
            <ActivityIndicator size="large" color="#3B82F6" />
            <Text className="text-white mt-4 font-black text-lg">
              {t("ocr.analyzing")}
            </Text>
            <Text className="text-white/60 mt-2 text-sm">
              {t("ocr.analyzing_desc")}
            </Text>
          </View>
        )}

        {/* Error Dialog */}
        <Dialog
          visible={showError}
          onClose={() => setShowError(false)}
          onConfirm={() => setShowError(false)}
          title={t("ocr.error_title")}
          description={errorMsg}
          confirmLabel={t("ocr.understood")}
          isDanger={true}
          icon={AlertCircle}
          hideCancel={true}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "black",
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  frameContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  frame: {
    width: width * 0.8,
    height: height * 0.45,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.3)",
    borderRadius: 24,
    overflow: "hidden",
  },
  scanLine: {
    width: "100%",
    height: 4,
    backgroundColor: "#3B82F6",
    shadowColor: "#3B82F6",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 10,
    elevation: 5,
  },
  footer: {
    paddingTop: 30,
    paddingBottom: 50,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    overflow: "hidden",
  },
  captureBtn: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "white",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  processingOverlay: {
    backgroundColor: "rgba(0,0,0,0.5)",
    zIndex: 100,
  },
});

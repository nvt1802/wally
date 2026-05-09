import { GlassCard } from "@/components/ui/GlassCard";
import { AIService } from "@/services/AIService";
import { VoiceService } from "@/services/VoiceService";
import { useAccountStore } from "@/store/useAccountStore";
import { useCategoryStore } from "@/store/useCategoryStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { useTransactionStore } from "@/store/useTransactionStore";
import { getAppBackground, useThemeColors } from "@/utils/theme";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { format } from "date-fns";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import {
  ArrowLeft,
  Bot,
  Brain,
  ChevronRight,
  History,
  Mic,
  PieChart,
  Plus,
  Send,
  Sparkles,
  Target,
  Trash2,
  TrendingDown,
  User,
  X,
} from "lucide-react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  ImageBackground,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Markdown from "react-native-markdown-display";
import Animated, {
  FadeIn,
  FadeInDown,
  FadeInUp,
  Layout,
  SlideInRight,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

interface Message {
  id: string;
  text: string;
  sender: "user" | "ai";
  timestamp: Date;
}

const FeatureCard = ({
  icon: Icon,
  title,
  description,
  onPress,
  colors,
}: any) => {
  const { isLight, textColor, subTextColor } = useThemeColors();
  return (
    <TouchableOpacity onPress={onPress} className="mb-3">
      <GlassCard borderRadius={24} className="p-4">
        <View className="flex-row items-center mb-2">
          <View
            className={`w-10 h-10 rounded-2xl items-center justify-center mr-3 ${colors.bg}`}
          >
            <Icon size={20} color={colors.icon} />
          </View>
          <Text className={`${textColor} font-bold text-base flex-1`}>
            {title}
          </Text>
          <ChevronRight size={16} color={isLight ? "#94a3b8" : "#64748b"} />
        </View>
        <Text className={`${subTextColor} text-xs leading-5 ml-[52px]`}>
          {description}
        </Text>
      </GlassCard>
    </TouchableOpacity>
  );
};

export default function AIAdvisorScreen() {
  const router = useRouter();
  const { appTheme } = useSettingsStore();
  const { isLight, textColor, subTextColor, text, subText, primary } =
    useThemeColors();
  const scrollViewRef = useRef<ScrollView>(null);
  const { t, i18n } = useTranslation();

  const [input, setInput] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [sessions, setSessions] = useState<any[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);

  // Storage Keys
  const SESSIONS_KEY = "wally_chat_sessions_list";
  const SESSION_PREFIX = "wally_chat_session_";

  const startNewChat = useCallback(() => {
    const newId = Date.now().toString();
    setCurrentSessionId(newId);
    const welcomeMsg: Message = {
      id: "1",
      text: t("ai_advisor.assistant_hello"),
      sender: "ai",
      timestamp: new Date(),
    };
    setMessages([welcomeMsg]);
    setShowWelcome(true);
    setIsHistoryOpen(false);
  }, [t]);

  // Load session list on mount
  useEffect(() => {
    const loadSessions = async () => {
      try {
        const savedSessions = await AsyncStorage.getItem(SESSIONS_KEY);
        if (savedSessions) {
          const parsed = JSON.parse(savedSessions);
          setSessions(parsed);
        }
        // Always start a fresh chat when entering the page
        startNewChat();
      } catch (error) {
        console.error("Failed to load sessions:", error);
        startNewChat();
      }
    };
    loadSessions();
  }, [startNewChat]);

  const loadSession = async (id: string) => {
    try {
      const savedMessages = await AsyncStorage.getItem(SESSION_PREFIX + id);
      if (savedMessages) {
        const parsed = JSON.parse(savedMessages).map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp),
        }));
        setMessages(parsed);
        setCurrentSessionId(id);
        setShowWelcome(false);
        setIsHistoryOpen(false);
      }
    } catch (error) {
      console.error("Failed to load session:", error);
    }
  };

  const saveCurrentSession = async (updatedMessages: Message[]) => {
    if (!currentSessionId) return;

    try {
      // Save messages
      await AsyncStorage.setItem(
        SESSION_PREFIX + currentSessionId,
        JSON.stringify(updatedMessages),
      );

      // Update session list
      const firstUserMsg =
        updatedMessages.find((m) => m.sender === "user")?.text ||
        t("ai_advisor.new_chat");
      const title =
        firstUserMsg.length > 30
          ? firstUserMsg.substring(0, 30) + "..."
          : firstUserMsg;

      const newSessionInfo = {
        id: currentSessionId,
        title,
        timestamp: new Date(),
        lastMessage: updatedMessages[updatedMessages.length - 1].text,
      };

      const otherSessions = sessions.filter((s) => s.id !== currentSessionId);
      const updatedSessions = [newSessionInfo, ...otherSessions];

      setSessions(updatedSessions);
      await AsyncStorage.setItem(SESSIONS_KEY, JSON.stringify(updatedSessions));
    } catch (error) {
      console.error("Failed to save session:", error);
    }
  };

  const deleteSession = async (id: string) => {
    try {
      const updatedSessions = sessions.filter((s) => s.id !== id);
      setSessions(updatedSessions);
      await AsyncStorage.setItem(SESSIONS_KEY, JSON.stringify(updatedSessions));
      await AsyncStorage.removeItem(SESSION_PREFIX + id);

      if (currentSessionId === id) {
        if (updatedSessions.length > 0) {
          loadSession(updatedSessions[0].id);
        } else {
          startNewChat();
        }
      }
    } catch (error) {
      console.error("Failed to delete session:", error);
    }
  };

  useEffect(() => {
    VoiceService.init(
      (result) => {
        if (result.text) {
          setInput(result.text);
          if (result.isFinal) {
            // Option to auto-send if result is final
            // handleSend(result.text);
          }
        }
      },
      (error) => {
        console.error("Voice Error:", error);
        setIsListening(false);
      },
    );

    return () => {
      VoiceService.destroy();
    };
  }, []);

  const toggleVoice = async () => {
    try {
      if (isListening) {
        await VoiceService.stop();
        setIsListening(false);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        setInput(""); // Clear input when starting voice
        await VoiceService.start();
        setIsListening(true);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
    } catch (error) {
      console.error("Toggle Voice Error:", error);
      setIsListening(false);
    }
  };

  const micAnimatedStyle = useAnimatedStyle(() => {
    if (!isListening) return { transform: [{ scale: 1 }], opacity: 1 };
    return {
      transform: [
        {
          scale: withRepeat(
            withSequence(
              withTiming(1.2, { duration: 500 }),
              withTiming(1, { duration: 500 }),
            ),
            -1,
            true,
          ),
        },
      ],
      opacity: withRepeat(
        withSequence(
          withTiming(0.6, { duration: 500 }),
          withTiming(1, { duration: 500 }),
        ),
        -1,
        true,
      ),
    };
  });

  const markdownStyles = {
    body: {
      color: text,
      fontSize: 14,
      lineHeight: 22,
    },
    strong: {
      fontWeight: "bold" as const,
    },
    bullet_list: {
      marginVertical: 8,
    },
    ordered_list: {
      marginVertical: 8,
    },
    list_item: {
      marginVertical: 4,
    },
    heading1: {
      fontSize: 20,
      fontWeight: "900" as const,
      marginVertical: 10,
      color: primary,
    },
    heading2: {
      fontSize: 18,
      fontWeight: "bold" as const,
      marginVertical: 8,
      color: primary,
    },
    heading3: {
      fontSize: 16,
      fontWeight: "bold" as const,
      marginVertical: 6,
    },
    paragraph: {
      marginTop: 0,
      marginBottom: 8,
      flexWrap: "wrap" as const,
    },
    code_inline: {
      backgroundColor: isLight ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.1)",
      paddingHorizontal: 4,
      borderRadius: 4,
      fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
    },
    code_block: {
      backgroundColor: isLight ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.1)",
      padding: 12,
      borderRadius: 12,
      marginVertical: 8,
      fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
      fontSize: 12,
    },
    table: {
      borderWidth: 1,
      borderColor: isLight ? "rgba(0,0,0,0.1)" : "rgba(255,255,255,0.2)",
      borderRadius: 8,
      marginVertical: 8,
    },
    tr: {
      borderBottomWidth: 1,
      borderColor: isLight ? "rgba(0,0,0,0.1)" : "rgba(255,255,255,0.2)",
      flexDirection: "row" as const,
    },
    th: {
      padding: 8,
      backgroundColor: isLight ? "rgba(0,0,0,0.03)" : "rgba(255,255,255,0.05)",
      fontWeight: "bold" as const,
    },
    td: {
      padding: 8,
    },
    blockquote: {
      backgroundColor: isLight ? "rgba(0,0,0,0.02)" : "rgba(255,255,255,0.05)",
      borderLeftWidth: 4,
      borderLeftColor: primary,
      paddingHorizontal: 12,
      paddingVertical: 8,
      marginVertical: 8,
      borderRadius: 4,
    },
    link: {
      color: primary,
      textDecorationLine: "underline" as const,
    },
  };

  const { transactions } = useTransactionStore();
  const { accounts } = useAccountStore();
  const { categories } = useCategoryStore();

  const handleSend = async (customInput?: string) => {
    const textToSend = customInput || input;
    if (!textToSend.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: textToSend,
      sender: "user",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setShowWelcome(false);
    setInput("");
    setIsLoading(true);

    try {
      const context = {
        transactions: transactions.slice(0, 100).map((t) => ({
          amount: t.amount,
          type: t.type,
          category:
            categories.find((c) => c.id === t.categoryId)?.name ||
            "Chưa phân loại",
          date: t.date,
          note: t.note,
        })),
        accounts: accounts.map((a) => ({
          name: a.name,
          balance: a.currentBalance,
          type: a.type,
        })),
        currentDate: format(new Date(), "yyyy-MM-dd"),
        language: i18n.language,
      };

      const response = await AIService.chatWithWally(
        textToSend,
        context,
        messages,
      );

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: response,
        sender: "ai",
        timestamp: new Date(),
      };
      const newMessages = [...messages, userMessage, aiMessage];
      setMessages(newMessages);
      saveCurrentSession(newMessages);
    } catch (error) {
      console.error("AI Chat Error:", error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: t("ai_advisor.error"),
        sender: "ai",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const showSubscription = Keyboard.addListener("keyboardDidShow", () => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    });
    return () => showSubscription.remove();
  }, []);

  useEffect(() => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages]);

  return (
    <ImageBackground
      source={getAppBackground(appTheme)}
      className="flex-1"
      resizeMode="cover"
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
      >
        <View className="flex-1 pt-[60px]">
          {/* Standardized Header */}
          <View className="flex-row items-center justify-between mb-4 px-6">
            <View className="flex-row items-center gap-4">
              <TouchableOpacity
                onPress={() => router.back()}
                className={`w-10 h-10 rounded-full ${isLight ? "bg-black/5" : "bg-white/5"} items-center justify-center`}
              >
                <ArrowLeft size={20} color={isLight ? "#0F172A" : "#FFFFFF"} />
              </TouchableOpacity>
              <View>
                <View className="flex-row items-center gap-3">
                  <View className="w-8 h-8 rounded-xl bg-indigo-500/10 items-center justify-center">
                    <Sparkles size={16} color="#6366F1" />
                  </View>
                  <Text
                    className={`${textColor} text-3xl font-black tracking-tight`}
                  >
                    {t("ai_advisor.title")}
                  </Text>
                </View>
                <Text
                  className={`${subTextColor} text-[10px] font-black uppercase tracking-[3px] ml-11 mt-1`}
                >
                  {t("ai_advisor.subtitle")}
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => setIsHistoryOpen(true)}
              className={`w-10 h-10 rounded-full ${isLight ? "bg-black/5" : "bg-white/5"} items-center justify-center`}
            >
              <History size={20} color={isLight ? "#0F172A" : "#FFFFFF"} />
            </TouchableOpacity>
          </View>

          {/* Chat Messages */}
          <ScrollView
            ref={scrollViewRef}
            className="flex-1 px-5"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingBottom: 40,
              paddingTop: 10,
              flexGrow: 1,
            }}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
          >
            {showWelcome && (
              <Animated.View
                entering={FadeInDown.duration(800).delay(200)}
                className="mb-8"
              >
                <View className="flex-row items-center mb-8 px-2 mt-4">
                  <View className="w-20 h-20 rounded-[32px] bg-indigo-500 items-center justify-center mr-5 shadow-2xl shadow-indigo-500/40">
                    <Brain size={40} color="white" />
                    <View className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-white items-center justify-center shadow-lg">
                      <Sparkles size={16} color="#6366F1" fill="#6366F1" />
                    </View>
                  </View>

                  <View className="flex-1">
                    <Text className={`${textColor} text-2xl font-black mb-1`}>
                      {t("ai_advisor.welcome_title")}
                    </Text>
                    <Text
                      className={`${subTextColor} text-[13px] leading-5 font-medium`}
                    >
                      {t("ai_advisor.welcome_desc")}
                    </Text>
                  </View>
                </View>

                <View className="w-full">
                  <FeatureCard
                    icon={PieChart}
                    title={t("ai_advisor.feature_analysis_title")}
                    description={t("ai_advisor.feature_analysis_desc")}
                    onPress={() =>
                      handleSend(t("ai_advisor.feature_analysis_title"))
                    }
                    colors={{ bg: "bg-blue-500/10", icon: "#3B82F6" }}
                  />
                  <FeatureCard
                    icon={Target}
                    title={t("ai_advisor.feature_advice_title")}
                    description={t("ai_advisor.feature_advice_desc")}
                    onPress={() =>
                      handleSend(t("ai_advisor.feature_advice_title"))
                    }
                    colors={{ bg: "bg-emerald-500/10", icon: "#10B981" }}
                  />
                  <FeatureCard
                    icon={TrendingDown}
                    title={t("ai_advisor.feature_anomaly_title")}
                    description={t("ai_advisor.feature_anomaly_desc")}
                    onPress={() =>
                      handleSend(t("ai_advisor.feature_anomaly_title"))
                    }
                    colors={{ bg: "bg-rose-500/10", icon: "#F43F5E" }}
                  />
                </View>
              </Animated.View>
            )}

            {messages.map((msg, index) => (
              <Animated.View
                key={msg.id}
                entering={
                  index === messages.length - 1
                    ? SlideInRight.springify()
                    : undefined
                }
                layout={Layout.springify()}
                className={`flex-row mb-6 ${
                  msg.sender === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {msg.sender === "ai" && (
                  <View className="w-8 h-8 rounded-xl bg-indigo-500 items-center justify-center mr-2 mt-auto mb-2 shadow-lg shadow-indigo-500/30">
                    <Bot size={16} color="white" />
                  </View>
                )}
                <View style={{ maxWidth: "82%" }}>
                  {msg.sender === "user" ? (
                    <LinearGradient
                      colors={["#6366F1", "#A855F7"]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={{ borderRadius: 24, borderBottomRightRadius: 4 }}
                      className="p-4 shadow-xl shadow-indigo-500/20"
                    >
                      <Text className="text-white text-[15px] leading-6 font-medium">
                        {msg.text}
                      </Text>
                      <Text className="text-white/50 text-[9px] mt-2 text-right font-black tracking-widest">
                        {format(msg.timestamp, "HH:mm")}
                      </Text>
                    </LinearGradient>
                  ) : (
                    <GlassCard
                      borderRadius={24}
                      style={{ borderBottomLeftRadius: 4 }}
                      className={`p-4 ${isLight ? "bg-white/80" : "bg-slate-900/40"}`}
                    >
                      <Markdown style={markdownStyles}>{msg.text}</Markdown>
                      <View className="flex-row items-center justify-between mt-3 pt-3 border-t border-black/5">
                        <View className="flex-row items-center gap-1.5">
                          <Sparkles size={10} color="#6366F1" />
                          <Text
                            className={`${subTextColor} text-[9px] font-black uppercase tracking-widest opacity-60`}
                          >
                            {t("ai_advisor.assistant_name")}
                          </Text>
                        </View>
                        <Text
                          className={`${subTextColor} text-[9px] opacity-60 font-medium`}
                        >
                          {format(msg.timestamp, "HH:mm")}
                        </Text>
                      </View>
                    </GlassCard>
                  )}
                </View>
                {msg.sender === "user" && (
                  <View className="w-8 h-8 rounded-xl bg-slate-500/10 items-center justify-center ml-2 mt-auto mb-2 border border-black/5">
                    <User size={16} color={isLight ? "#64748b" : "#FFFFFF"} />
                  </View>
                )}
              </Animated.View>
            ))}

            {isLoading && (
              <Animated.View
                entering={FadeIn.duration(400)}
                className="flex-row mb-4 justify-start"
              >
                <View className="w-8 h-8 rounded-xl bg-indigo-500 items-center justify-center mr-2 mt-1 shadow-lg shadow-indigo-500/20">
                  <Sparkles size={16} color="white" />
                </View>
                <GlassCard borderRadius={20} className="p-4 py-3 bg-white/40">
                  <View className="flex-row items-center gap-2 px-1">
                    <ActivityIndicator size="small" color="#6366F1" />
                    <Text className={`${subTextColor} text-xs font-bold`}>
                      {t("ai_advisor.thinking")}
                    </Text>
                  </View>
                </GlassCard>
              </Animated.View>
            )}
          </ScrollView>

          {/* Input Area */}
          <Animated.View
            entering={FadeInUp.delay(400)}
            className="px-5 pb-10 pt-2"
          >
            {!showWelcome && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                className="mb-4"
                contentContainerStyle={{ gap: 8, paddingHorizontal: 4 }}
              >
                {[
                  t("ai_advisor.prompt_financial_status"),
                  t("ai_advisor.prompt_saving"),
                  t("ai_advisor.prompt_forecast"),
                ].map((chip) => (
                  <TouchableOpacity key={chip} onPress={() => handleSend(chip)}>
                    <GlassCard
                      borderRadius={16}
                      className="py-2.5 px-5 border-indigo-500/20"
                    >
                      <Text
                        className={`${textColor} text-[11px] font-black uppercase tracking-widest`}
                      >
                        {chip}
                      </Text>
                    </GlassCard>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}

            <GlassCard
              borderRadius={32}
              className="p-2 shadow-2xl"
              borderOpacity={0.1}
            >
              <View className="flex-row items-end">
                <TouchableOpacity
                  onPress={toggleVoice}
                  className={`w-12 h-12 rounded-full items-center justify-center ${
                    isListening
                      ? "bg-rose-500 shadow-lg shadow-rose-500/40"
                      : isLight
                        ? "bg-slate-100"
                        : "bg-white/10"
                  }`}
                >
                  <Animated.View style={micAnimatedStyle}>
                    <Mic
                      size={20}
                      color={
                        isListening ? "white" : isLight ? "#64748b" : "#cbd5e1"
                      }
                    />
                  </Animated.View>
                </TouchableOpacity>

                <TextInput
                  className={`flex-1 px-4 py-3 ${textColor} text-[15px] font-medium min-h-[48px] max-h-[120px]`}
                  placeholder={t("ai_advisor.placeholder")}
                  placeholderTextColor={isLight ? "#94a3b8" : "#64748b"}
                  value={input}
                  onChangeText={setInput}
                  multiline
                  textAlignVertical="center"
                  maxLength={500}
                />

                <TouchableOpacity
                  onPress={() => handleSend()}
                  disabled={isLoading || !input.trim()}
                  className={`w-12 h-12 rounded-full items-center justify-center ${
                    input.trim()
                      ? "bg-indigo-500 shadow-lg shadow-indigo-500/40"
                      : "bg-slate-500/10 opacity-30"
                  }`}
                >
                  <Send size={20} color="white" />
                </TouchableOpacity>
              </View>
            </GlassCard>
          </Animated.View>
        </View>

        {/* History Overlay */}
        {isHistoryOpen && (
          <Animated.View
            entering={FadeIn.duration(300)}
            className="absolute inset-0 z-50"
          >
            <BlurView
              intensity={Platform.OS === "ios" ? 40 : 100}
              tint={isLight ? "light" : "dark"}
              className="flex-1"
              style={{
                backgroundColor: isLight
                  ? "rgba(255, 255, 255, 0.95)"
                  : "rgba(15, 23, 42, 0.98)",
              }}
            >
              <View className="flex-1 pt-14 px-6">
                <View className="flex-row items-center justify-between mb-8">
                  <View>
                    <Text
                      className={`${textColor} text-2xl font-black tracking-tight`}
                    >
                      {t("ai_advisor.history_title")}
                    </Text>
                    <Text
                      className={`${subTextColor} text-[10px] font-black uppercase tracking-[2px] mt-1`}
                    >
                      {sessions.length} cuộc hội thoại
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => setIsHistoryOpen(false)}
                    className="w-10 h-10 rounded-full bg-black/5 items-center justify-center"
                  >
                    <X size={20} color={isLight ? "#0F172A" : "#FFFFFF"} />
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  onPress={startNewChat}
                  className="flex-row items-center p-5 rounded-3xl bg-indigo-500 mb-8 shadow-xl shadow-indigo-500/30"
                >
                  <View className="w-10 h-10 rounded-2xl bg-white/20 items-center justify-center mr-4">
                    <Plus size={20} color="white" />
                  </View>
                  <Text className="text-white font-black text-lg tracking-tight">
                    {t("ai_advisor.new_chat")}
                  </Text>
                </TouchableOpacity>

                <ScrollView
                  className="flex-1"
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={{ paddingBottom: 40 }}
                >
                  {sessions.length === 0 ? (
                    <View className="items-center justify-center py-20 opacity-40">
                      <Brain
                        size={60}
                        color={subText}
                        strokeWidth={1}
                        style={{ marginBottom: 16 }}
                      />
                      <Text className={`${subTextColor} text-lg font-bold`}>
                        {t("ai_advisor.no_history")}
                      </Text>
                    </View>
                  ) : (
                    sessions.map((session) => (
                      <View
                        key={session.id}
                        className="flex-row items-center mb-4"
                      >
                        <TouchableOpacity
                          onPress={() => loadSession(session.id)}
                          className={`flex-1 p-5 rounded-3xl border ${
                            currentSessionId === session.id
                              ? "bg-indigo-500/10 border-indigo-500/20"
                              : isLight
                                ? "bg-black/5 border-black/5"
                                : "bg-white/5 border-white/5"
                          }`}
                        >
                          <View className="flex-row items-center justify-between mb-2">
                            <Text
                              className={`${textColor} font-black text-base flex-1 mr-2`}
                              numberOfLines={1}
                            >
                              {session.title}
                            </Text>
                            <Text
                              className={`${subTextColor} text-[10px] font-bold`}
                            >
                              {format(new Date(session.timestamp), "dd/MM")}
                            </Text>
                          </View>
                          <Text
                            className={`${subTextColor} text-xs`}
                            numberOfLines={2}
                          >
                            {session.lastMessage}
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          onPress={() => deleteSession(session.id)}
                          className="w-12 h-12 rounded-2xl items-center justify-center ml-3 bg-rose-500/10"
                        >
                          <Trash2 size={18} color="#F43F5E" opacity={0.6} />
                        </TouchableOpacity>
                      </View>
                    ))
                  )}
                </ScrollView>
              </View>
            </BlurView>
          </Animated.View>
        )}
      </KeyboardAvoidingView>
    </ImageBackground>
  );
}

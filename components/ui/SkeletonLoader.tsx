import React, { useEffect } from "react";
import { Animated, DimensionValue } from "react-native";

interface SkeletonLoaderProps {
  width?: DimensionValue;
  height?: DimensionValue;
  borderRadius?: number;
  className?: string;
}

export function SkeletonLoader({
  width = "100%",
  height = 20,
  borderRadius = 8,
  className = "",
}: SkeletonLoaderProps) {
  const opacity = React.useRef(new Animated.Value(0.1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.25,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.1,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, [opacity]);

  return (
    <Animated.View
      className={`bg-white ${className}`}
      style={[
        {
          width,
          height,
          borderRadius,
          opacity,
        },
      ]}
    />
  );
}

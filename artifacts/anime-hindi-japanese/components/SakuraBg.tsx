import React, { useRef, useEffect } from "react";
import { Animated, StyleSheet, View, Dimensions, Platform } from "react-native";

const { width, height } = Dimensions.get("window");

const NUM_PETALS = 8;

interface Petal {
  x: Animated.Value;
  y: Animated.Value;
  rotation: Animated.Value;
  opacity: Animated.Value;
  size: number;
  startX: number;
}

function SinglePetal({ petal }: { petal: Petal }) {
  const transform = [
    { translateX: petal.x },
    { translateY: petal.y },
    {
      rotate: petal.rotation.interpolate({
        inputRange: [0, 1],
        outputRange: ["0deg", "360deg"],
      }),
    },
  ];
  return (
    <Animated.Text
      style={[
        styles.petal,
        {
          opacity: petal.opacity,
          fontSize: petal.size,
          transform,
          left: petal.startX,
        },
      ]}
    >
      🌸
    </Animated.Text>
  );
}

export default function SakuraBg() {
  const petalsRef = useRef<Petal[]>(
    Array.from({ length: NUM_PETALS }, (_, i) => ({
      x: new Animated.Value(0),
      y: new Animated.Value(-50),
      rotation: new Animated.Value(0),
      opacity: new Animated.Value(0),
      size: 10 + Math.random() * 14,
      startX: (width / NUM_PETALS) * i + Math.random() * 40 - 20,
    }))
  );

  useEffect(() => {
    if (Platform.OS === "web") return;
    petalsRef.current.forEach((petal, idx) => {
      const duration = 6000 + idx * 800;
      const delay = idx * 600;
      const drift = (Math.random() - 0.5) * 80;

      const animate = () => {
        petal.x.setValue(0);
        petal.y.setValue(-50);
        petal.rotation.setValue(0);
        petal.opacity.setValue(0);

        Animated.parallel([
          Animated.sequence([
            Animated.delay(delay),
            Animated.timing(petal.opacity, {
              toValue: 0.7,
              duration: 500,
              useNativeDriver: true,
            }),
            Animated.timing(petal.opacity, {
              toValue: 0,
              duration: 500,
              delay: duration - 1000,
              useNativeDriver: true,
            }),
          ]),
          Animated.sequence([
            Animated.delay(delay),
            Animated.timing(petal.y, {
              toValue: height + 60,
              duration,
              useNativeDriver: true,
            }),
          ]),
          Animated.sequence([
            Animated.delay(delay),
            Animated.timing(petal.x, {
              toValue: drift,
              duration,
              useNativeDriver: true,
            }),
          ]),
          Animated.sequence([
            Animated.delay(delay),
            Animated.timing(petal.rotation, {
              toValue: 2,
              duration,
              useNativeDriver: true,
            }),
          ]),
        ]).start(() => animate());
      };
      animate();
    });
  }, []);

  if (Platform.OS === "web") return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {petalsRef.current.map((petal, idx) => (
        <SinglePetal key={idx} petal={petal} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  petal: {
    position: "absolute",
    top: 0,
  },
});

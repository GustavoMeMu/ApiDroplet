import React, { useRef } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Video } from 'expo-av';

const HomeScreen = () => {
  const videoRef = useRef(null);

  return (
    <SafeAreaView style={styles.container}>
      <Video
        ref={videoRef}
        source={require('./assets/video/vidfon.mp4')}
        style={styles.video}
        resizeMode="cover"
        shouldPlay 
        isLooping
        useNativeControls 
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000', 
  },
  video: {
    flex: 1,
  },
});

export default HomeScreen;

import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  PanResponder,
  Dimensions,
} from 'react-native';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faPlus } from '@fortawesome/free-solid-svg-icons';

interface FloatingCreateButtonProps {
  onPress: () => void;
  icon?: any;
  text?: string;
  backgroundColor?: string;
  textColor?: string;
}

const FloatingCreateButton: React.FC<FloatingCreateButtonProps> = ({
  onPress,
  icon = faPlus,
  text = 'Create Survey',
  backgroundColor = '#FF9D00',
  textColor = '#FFFFFF',
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const screenWidth = Dimensions.get('window').width;
  const screenHeight = Dimensions.get('window').height;
  
  // Initialize position at bottom right
  const pan = useRef(new Animated.ValueXY({ 
    x: screenWidth - 80, 
    y: screenHeight - 200 
  })).current;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        setIsDragging(true);
        pan.setOffset({
          x: (pan.x as any)._value,
          y: (pan.y as any)._value,
        });
        pan.setValue({ x: 0, y: 0 });
      },
      onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], {
        useNativeDriver: false,
      }),
      onPanResponderRelease: (evt, gestureState) => {
        setIsDragging(false);
        pan.flattenOffset();
        
        // Get current position
        const currentX = (pan.x as any)._value;
        const currentY = (pan.y as any)._value;
        
        // Button dimensions
        const buttonWidth = 70;
        const buttonHeight = 70;
        const margin = 20;
        
        // Calculate boundaries
        const maxX = screenWidth - buttonWidth - margin;
        const maxY = screenHeight - buttonHeight - margin - 100; // Account for status bar and navigation
        const minX = margin;
        const minY = margin;
        
        // Constrain position within screen bounds
        const constrainedX = Math.max(minX, Math.min(maxX, currentX));
        const constrainedY = Math.max(minY, Math.min(maxY, currentY));
        
        // Animate to constrained position
        Animated.spring(pan, {
          toValue: { x: constrainedX, y: constrainedY },
          useNativeDriver: false,
          tension: 100,
          friction: 8,
        }).start();
      },
    })
  ).current;

  return (
    <Animated.View
      style={[
        styles.floatingButton,
        {
          backgroundColor,
          transform: [
            { translateX: pan.x },
            { translateY: pan.y },
            { scale: isDragging ? 1.1 : 1.0 }
          ],
        },
        isDragging && styles.dragging,
      ]}
      {...panResponder.panHandlers}
    >
      <TouchableOpacity
        style={styles.buttonContent}
        onPress={onPress}
        activeOpacity={0.8}
        disabled={isDragging}
      >
        <FontAwesomeIcon icon={icon} size={20} color={textColor} />
        <Text style={[styles.text, { color: textColor }]}>{text}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  floatingButton: {
    position: 'absolute',
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    borderWidth: 2,
    borderColor: '#FF9D00',
  },
  dragging: {
    elevation: 16,
    shadowOpacity: 0.6,
    shadowRadius: 16,
  },
  buttonContent: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 35,
  },
  icon: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  text: {
    fontSize: 8,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default FloatingCreateButton;

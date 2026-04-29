import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  StatusBar,
  Pressable,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSettingsStore } from '../store/settingsStore';
import { RootStackParamList } from '../navigation/AppNavigator';

type ReaderNavProp = NativeStackNavigationProp<RootStackParamList, 'Reader'>;

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const RED_LETTER_X = SCREEN_WIDTH * 0.5;
const VOWELS = new Set(['a', 'e', 'i', 'o', 'u', 'A', 'E', 'I', 'O', 'U']);

interface CharInfo {
  char: string;
  x: number;
  isRed: boolean;
}

function findRedLetterIndex(word: string): number {
  const len = word.length;
  if (len === 0) return 0;
  
  if (len % 2 === 1) {
    return Math.floor(len / 2);
  }
  
  const leftCenter = Math.floor(len / 2) - 1;
  const rightCenter = Math.floor(len / 2);
  
  const leftChar = word[leftCenter].toLowerCase();
  const rightChar = word[rightCenter].toLowerCase();
  
  const leftIsVowel = VOWELS.has(leftChar);
  const rightIsVowel = VOWELS.has(rightChar);
  
  if (leftIsVowel && !rightIsVowel) return leftCenter;
  if (!leftIsVowel && rightIsVowel) return rightCenter;
  if (leftIsVowel && rightIsVowel) return leftCenter;
  
  return leftCenter;
}

function getCharWidth(char: string): number {
  const avgWidth = 28;
  
  if ('liltfj'.includes(char.toLowerCase())) return avgWidth * 0.55;
  if ('mwMW'.includes(char)) return avgWidth * 1.35;
  if (char === char.toUpperCase() && char !== char.toLowerCase()) return avgWidth * 1.15;
  if ('.'.includes(char)) return avgWidth * 0.4;
  if (',!?;:'.includes(char)) return avgWidth * 0.5;
  if ('-"'.includes(char)) return avgWidth * 0.6;
  
  return avgWidth;
}

function parseText(text: string): string[] {
  return text
    .split(/\s+/)
    .filter(word => word.length > 0)
    .map(word => word.replace(/[^\w'"-]/g, ''))
    .filter(word => word.length > 0);
}

function calculateChars(word: string): CharInfo[] {
  const redIndex = findRedLetterIndex(word);
  const charWidths = word.split('').map(getCharWidth);
  const totalWidth = charWidths.reduce((a, b) => a + b, 0);
  
  const redCharStart = charWidths.slice(0, redIndex).reduce((a, b) => a + b, 0);
  const redCharWidth = charWidths[redIndex] || 0;
  const redCharCenter = redCharStart + redCharWidth / 2;
  
  const scale = Math.min(1, (SCREEN_WIDTH * 0.9) / totalWidth);
  
  const scaledRedCenter = redCharCenter * scale;
  const offset = RED_LETTER_X - scaledRedCenter;
  
  let currentX = offset;
  
  return word.split('').map((char, i) => {
    const x = currentX;
    currentX += charWidths[i] * scale;
    return {
      char,
      x: x,
      isRed: i === redIndex,
    };
  });
}

export default function ReaderScreen() {
  const navigation = useNavigation<ReaderNavProp>();
  const { text, velocity } = useSettingsStore();
  
  const [words, setWords] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(true);
  const [chars, setChars] = useState<CharInfo[]>([]);
  const [showControls, setShowControls] = useState(true);
  
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const intervalMs = 60000 / velocity;
  
  useEffect(() => {
    if (text) {
      const parsedWords = parseText(text);
      setWords(parsedWords);
      setCurrentIndex(0);
      setIsPaused(true);
      setChars([]);
    }
    
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [text, velocity]);
  
  const displayWord = useCallback((index: number) => {
    if (index >= words.length) {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      setChars([]);
      return;
    }
    
    const word = words[index];
    const newChars = calculateChars(word);
    setChars(newChars);
  }, [words]);
  
  useEffect(() => {
    if (!isPaused && words.length > 0) {
      displayWord(currentIndex);
      
      timerRef.current = setInterval(() => {
        setCurrentIndex(prev => {
          const next = prev + 1;
          if (next >= words.length) {
            if (timerRef.current) {
              clearInterval(timerRef.current);
              timerRef.current = null;
            }
            return prev;
          }
          displayWord(next);
          return next;
        });
      }, intervalMs);
      
      return () => {
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
      };
    }
  }, [isPaused, words.length, intervalMs]);
  
  useEffect(() => {
    if (!isPaused && currentIndex < words.length && words.length > 0) {
      displayWord(currentIndex);
    }
  }, [currentIndex, isPaused]);
  
  const togglePause = useCallback(() => {
    if (currentIndex >= words.length - 1 && !isPaused) {
      setCurrentIndex(0);
    }
    setIsPaused(prev => {
      if (prev) {
        if (currentIndex >= words.length - 1) {
          setCurrentIndex(0);
        }
      }
      return !prev;
    });
    setShowControls(true);
    setTimeout(() => setShowControls(false), 3000);
  }, [currentIndex, words.length, isPaused]);
  
  const handleTap = () => {
    togglePause();
  };
  
  const goBack = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsPaused(true);
    navigation.goBack();
  }, [navigation]);
  
  const restart = useCallback(() => {
    setCurrentIndex(0);
    if (!isPaused) {
      displayWord(0);
    }
  }, [isPaused, displayWord]);
  
  return (
    <Pressable style={styles.container} onPress={handleTap}>
      <StatusBar barStyle="light-content" />
      
      <View style={styles.header}>
        {showControls && (
          <TouchableOpacity style={styles.exitButton} onPress={goBack}>
            <Text style={styles.exitButtonText}>Exit</Text>
          </TouchableOpacity>
        )}
        <Text style={styles.progress}>
          {currentIndex + 1} / {words.length}
        </Text>
        {showControls && (
          <TouchableOpacity style={styles.restartButton} onPress={restart}>
            <Text style={styles.restartButtonText}>Restart</Text>
          </TouchableOpacity>
        )}
      </View>
      
      <View style={styles.wordContainer}>
        {chars.length > 0 && (
          <View style={styles.wordWrapper}>
            {chars.map((charInfo, i) => (
              <Text
                key={i}
                style={[
                  styles.char,
                  { left: charInfo.x },
                  charInfo.isRed && styles.redChar,
                ]}
              >
                {charInfo.char}
              </Text>
            ))}
          </View>
        )}
        
        {isPaused && currentIndex < words.length && (
          <TouchableOpacity style={styles.playButton} onPress={togglePause}>
            <Text style={styles.playButtonText}>▶</Text>
          </TouchableOpacity>
        )}
        
        {isPaused && currentIndex >= words.length && words.length > 0 && (
          <TouchableOpacity
            style={styles.playButton}
            onPress={() => {
              setCurrentIndex(0);
              setIsPaused(false);
            }}
          >
            <Text style={styles.playButtonText}>↺</Text>
          </TouchableOpacity>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: 20,
  },
  exitButton: {
    padding: 10,
  },
  exitButtonText: {
    color: '#ff3b30',
    fontSize: 16,
  },
  progress: {
    color: '#666',
    fontSize: 14,
  },
  restartButton: {
    padding: 10,
  },
  restartButtonText: {
    color: '#ff3b30',
    fontSize: 16,
  },
  wordContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'flex-start',
    position: 'relative',
    width: SCREEN_WIDTH,
  },
  wordWrapper: {
    position: 'relative',
    width: SCREEN_WIDTH,
    height: 80,
  },
  char: {
    position: 'absolute',
    color: '#fff',
    fontSize: 48,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  redChar: {
    color: '#ff3b30',
  },
  playButton: {
    marginTop: 40,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#222',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
  },
  playButtonText: {
    color: '#fff',
    fontSize: 32,
    marginLeft: 4,
  },
});
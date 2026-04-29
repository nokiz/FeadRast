import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useSettingsStore } from '../store/settingsStore';
import * as DocumentPicker from 'expo-document-picker';
import { RootStackParamList } from '../navigation/AppNavigator';

type SettingsNavProp = NativeStackNavigationProp<RootStackParamList, 'Settings'>;

export default function SettingsScreen() {
  const navigation = useNavigation<SettingsNavProp>();
  const { text, velocity, setText, setVelocity } = useSettingsStore();
  const [inputText, setInputText] = useState(text);
  const [inputVelocity, setInputVelocity] = useState(velocity);

  const handleFilePick = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'text/plain',
      });

      if (result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        if (file.uri) {
          const response = await fetch(file.uri);
          const fileText = await response.text();
          setInputText(fileText);
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to import file');
    }
  };

  const handleStart = () => {
    if (!inputText.trim()) {
      Alert.alert('Error', 'Please enter or import some text');
      return;
    }
    setText(inputText.trim());
    setVelocity(inputVelocity);
    navigation.navigate('Reader');
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>FeadRast</Text>
        <Text style={styles.subtitle}>Speed Reading Trainer</Text>

        <Text style={styles.label}>Text to Read</Text>
        <TextInput
          style={styles.textInput}
          value={inputText}
          onChangeText={setInputText}
          placeholder="Enter or import text..."
          placeholderTextColor="#666"
          multiline
          textAlignVertical="top"
        />

        <TouchableOpacity style={styles.importButton} onPress={handleFilePick}>
          <Text style={styles.importButtonText}>Import Text File</Text>
        </TouchableOpacity>

        <Text style={styles.label}>Reading Velocity</Text>
        <View style={styles.velocityContainer}>
          <Text style={styles.velocityValue}>{inputVelocity} WPM</Text>
          
          <View style={styles.velocityControls}>
            <TouchableOpacity
              style={styles.adjustButton}
              onPress={() => setInputVelocity(Math.max(50, inputVelocity - 50))}
            >
              <Text style={styles.adjustButtonText}>-50</Text>
            </TouchableOpacity>
            
            <View style={styles.sliderTrack}>
              <View
                style={[
                  styles.sliderFill,
                  { width: `${((inputVelocity - 50) / 950) * 100}%` },
                ]}
              />
            </View>
            
            <TouchableOpacity
              style={styles.adjustButton}
              onPress={() => setInputVelocity(Math.min(1000, inputVelocity + 50))}
            >
              <Text style={styles.adjustButtonText}>+50</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.quickButtons}>
            <TouchableOpacity
              style={styles.quickButton}
              onPress={() => setInputVelocity(100)}
            >
              <Text style={styles.quickButtonText}>100</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickButton}
              onPress={() => setInputVelocity(200)}
            >
              <Text style={styles.quickButtonText}>200</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickButton}
              onPress={() => setInputVelocity(300)}
            >
              <Text style={styles.quickButtonText}>300</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickButton}
              onPress={() => setInputVelocity(500)}
            >
              <Text style={styles.quickButtonText}>500</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.quickButton}
              onPress={() => setInputVelocity(750)}
            >
              <Text style={styles.quickButtonText}>750</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity style={styles.startButton} onPress={handleStart}>
          <Text style={styles.startButtonText}>Start Reading</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  scrollContent: {
    padding: 24,
    paddingTop: 60,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
    marginBottom: 32,
  },
  label: {
    fontSize: 14,
    color: '#888',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  textInput: {
    backgroundColor: '#111',
    borderRadius: 12,
    padding: 16,
    color: '#fff',
    fontSize: 16,
    minHeight: 150,
    borderWidth: 1,
    borderColor: '#333',
    marginBottom: 12,
  },
  importButton: {
    backgroundColor: '#222',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginBottom: 24,
  },
  importButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  velocityContainer: {
    backgroundColor: '#111',
    borderRadius: 12,
    padding: 16,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: '#333',
  },
  velocityValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 16,
  },
  velocityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  adjustButton: {
    width: 60,
    height: 44,
    borderRadius: 8,
    backgroundColor: '#222',
    alignItems: 'center',
    justifyContent: 'center',
  },
  adjustButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  sliderTrack: {
    flex: 1,
    height: 8,
    backgroundColor: '#333',
    borderRadius: 4,
    marginHorizontal: 12,
    overflow: 'hidden',
  },
  sliderFill: {
    height: '100%',
    backgroundColor: '#ff3b30',
    borderRadius: 4,
  },
  quickButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  quickButton: {
    backgroundColor: '#222',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  quickButtonText: {
    color: '#fff',
    fontSize: 14,
  },
  startButton: {
    backgroundColor: '#ff3b30',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
  },
  startButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
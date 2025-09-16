import React, { useState, useEffect } from 'react';
import {
  View,
  Image,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ViewStyle,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { storage } from '@/hooks/todo-store';

const PROFILE_KEY = 'user_profile';

interface ProfilePhotoProps {
  size?: number;
  style?: ViewStyle;
}

export function ProfilePhoto({ size = 40, style }: ProfilePhotoProps) {
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  useEffect(() => {
    loadProfilePhoto();
  }, []);

  const loadProfilePhoto = async () => {
    try {
      const stored = await storage.getItem(PROFILE_KEY);
      if (stored) {
        const profile = JSON.parse(stored);
        if (profile.photoUri) {
          setPhotoUri(profile.photoUri);
        }
      }
    } catch (error) {
      console.error('Failed to load profile photo:', error);
    }
  };

  const pickImage = async () => {
    // Request permission to access media library
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (permissionResult.granted === false) {
      Alert.alert('Permission required', 'Permission to access camera roll is required!');
      return;
    }
    
    // Launch image picker
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    
    if (!result.canceled && result.assets && result.assets.length > 0) {
      const photoUri = result.assets[0].uri;
      setPhotoUri(photoUri);
      saveProfilePhoto(photoUri);
    }
  };

  const takePhoto = async () => {
    // Request permission to access camera
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    
    if (permissionResult.granted === false) {
      Alert.alert('Permission required', 'Permission to access camera is required!');
      return;
    }
    
    // Launch camera
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    
    if (!result.canceled && result.assets && result.assets.length > 0) {
      const photoUri = result.assets[0].uri;
      setPhotoUri(photoUri);
      saveProfilePhoto(photoUri);
    }
  };

  const saveProfilePhoto = async (photoUri: string) => {
    try {
      const stored = await storage.getItem(PROFILE_KEY);
      let profile = { photoUri, setupComplete: true };
      
      if (stored) {
        profile = { ...JSON.parse(stored), photoUri };
      }
      
      await storage.setItem(PROFILE_KEY, JSON.stringify(profile));
    } catch (error) {
      console.error('Failed to save profile photo:', error);
      Alert.alert('Error', 'Failed to save profile photo');
    }
  };

  const handlePress = () => {
    Alert.alert(
      'Update Profile Photo',
      'Choose an option',
      [
        {
          text: 'Take Photo',
          onPress: takePhoto,
        },
        {
          text: 'Choose from Library',
          onPress: pickImage,
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ],
      { cancelable: true }
    );
  };

  return (
    <TouchableOpacity 
      style={[styles.container, { width: size, height: size, borderRadius: size / 2 }, style]}
      onPress={handlePress}
      activeOpacity={0.8}
    >
      {photoUri ? (
        <Image 
          source={{ uri: photoUri }} 
          style={[styles.photo, { width: size, height: size, borderRadius: size / 2 }]} 
        />
      ) : (
        <View style={[styles.placeholder, { width: size, height: size, borderRadius: size / 2 }]}>
          <View style={[styles.dottedCircle, { width: size, height: size, borderRadius: size / 2 }]} />
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  photo: {
    resizeMode: 'cover',
  },
  placeholder: {
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dottedCircle: {
    borderWidth: 1,
    borderColor: '#2D2D2D',
    borderStyle: 'dashed',
  },
});
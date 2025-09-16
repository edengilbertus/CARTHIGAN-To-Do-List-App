import React, { useState, useRef, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Platform,
  Pressable,
} from 'react-native';
import { X, Plus } from 'lucide-react-native';
import { Todo } from '@/types/todo';
import { DottedPill } from './DottedPill';
import * as Haptics from 'expo-haptics';

interface AddTodoModalProps {
  visible: boolean;
  onClose: () => void;
  onAdd: (title: string, priority: Todo['priority']) => void;
  editTodo?: Todo | null;
  onUpdate?: (id: string, updates: Partial<Todo>) => void;
}

export function AddTodoModal({ 
  visible, 
  onClose, 
  onAdd, 
  editTodo, 
  onUpdate 
}: AddTodoModalProps) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<Todo['priority']>('medium');
  const slideAnim = useRef(new Animated.Value(0)).current;
  const inputRef = useRef<TextInput>(null);

  const isEditing = !!editTodo;

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;
    
    if (visible) {
      if (editTodo) {
        setTitle(editTodo.title);
        setPriority(editTodo.priority);
      } else {
        setTitle('');
        setPriority('medium');
      }
      
      Animated.spring(slideAnim, {
        toValue: 1,
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      }).start();
      
      timeoutId = setTimeout(() => {
        inputRef.current?.focus();
      }, 300);
    } else {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
    
    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [visible, editTodo, slideAnim]);

  const handleSubmit = () => {
    if (title.trim()) {
      if (Platform.OS !== 'web') {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      
      if (isEditing && editTodo && onUpdate) {
        onUpdate(editTodo.id, { title: title.trim(), priority });
      } else {
        onAdd(title.trim(), priority);
      }
      
      setTitle('');
      setPriority('medium');
      onClose();
    }
  };

  const handleClose = () => {
    setTitle('');
    setPriority('medium');
    onClose();
  };

  const priorities: { key: Todo['priority']; label: string; height: number }[] = [
    { key: 'low', label: 'Low', height: 30 },
    { key: 'medium', label: 'Medium', height: 45 },
    { key: 'high', label: 'High', height: 60 },
  ];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <Pressable style={styles.overlay} onPress={handleClose}>
        <Animated.View
          style={[
            styles.modal,
            {
              transform: [
                {
                  translateY: slideAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [300, 0],
                  }),
                },
                {
                  scale: slideAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.9, 1],
                  }),
                },
              ],
            },
          ]}
        >
          <View style={styles.header}>
            <Text style={styles.title}>
              {isEditing ? 'Edit Task' : 'Add New Task'}
            </Text>
            <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
              <X size={24} color="#6A6A6A" />
            </TouchableOpacity>
          </View>

          <TextInput
            ref={inputRef}
            style={styles.input}
            placeholder="What needs to be done?"
            value={title}
            onChangeText={setTitle}
            multiline
            maxLength={200}
            returnKeyType="done"
            onSubmitEditing={handleSubmit}
          />

          <Text style={styles.sectionTitle}>Priority</Text>
          <View style={styles.priorityContainer}>
            {priorities.map((p) => (
              <TouchableOpacity
                key={p.key}
                style={[
                  styles.priorityOption,
                  priority === p.key && styles.selectedPriority,
                ]}
                onPress={() => setPriority(p.key)}
                activeOpacity={0.7}
              >
                <DottedPill
                  width={60}
                  height={p.height}
                  color={priority === p.key ? '#2D2D2D' : '#A0A0A0'}
                />
                <Text
                  style={[
                    styles.priorityLabel,
                    priority === p.key && styles.selectedPriorityLabel,
                  ]}
                >
                  {p.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={[
              styles.submitButton,
              !title.trim() && styles.disabledButton,
            ]}
            onPress={handleSubmit}
            disabled={!title.trim()}
            activeOpacity={0.8}
          >
            <Plus size={20} color="#FFFFFF" />
            <Text style={styles.submitButtonText}>
              {isEditing ? 'Update Task' : 'Add Task'}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: '#F5F3F0',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    minHeight: 400,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#2D2D2D',
  },
  closeButton: {
    padding: 4,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#2D2D2D',
    minHeight: 80,
    textAlignVertical: 'top',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D2D2D',
    marginBottom: 16,
  },
  priorityContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 32,
  },
  priorityOption: {
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    flex: 1,
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  selectedPriority: {
    backgroundColor: '#E8E6E3',
    shadowOpacity: 0.2,
  },
  priorityLabel: {
    marginTop: 8,
    fontSize: 12,
    fontWeight: '500',
    color: '#6A6A6A',
  },
  selectedPriorityLabel: {
    color: '#2D2D2D',
    fontWeight: '600',
  },
  submitButton: {
    backgroundColor: '#2D2D2D',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  disabledButton: {
    backgroundColor: '#A0A0A0',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
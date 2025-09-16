import createContextHook from '@nkzw/create-context-hook';
import { useEffect, useState, useMemo, useCallback } from 'react';
import { Todo, TodoFilter } from '@/types/todo';
import { Platform } from 'react-native';

export const storage = {
  async getItem(key: string): Promise<string | null> {
    if (Platform.OS === 'web') {
      return localStorage.getItem(key);
    }
    const AsyncStorage = await import('@react-native-async-storage/async-storage');
    return AsyncStorage.default.getItem(key);
  },
  async setItem(key: string, value: string): Promise<void> {
    if (Platform.OS === 'web') {
      localStorage.setItem(key, value);
      return;
    }
    const AsyncStorage = await import('@react-native-async-storage/async-storage');
    return AsyncStorage.default.setItem(key, value);
  },
};

const STORAGE_KEY = 'todos';

export const [TodoProvider, useTodos] = createContextHook(() => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filter, setFilter] = useState<TodoFilter>('all');
  const [isLoading, setIsLoading] = useState(true);

  const loadTodos = useCallback(async () => {
    try {
      const stored = await storage.getItem(STORAGE_KEY);
      if (stored) {
        const parsedTodos = JSON.parse(stored).map((todo: any) => ({
          ...todo,
          createdAt: new Date(todo.createdAt),
        }));
        setTodos(parsedTodos);
      }
    } catch (error) {
      console.error('Failed to load todos:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTodos();
  }, [loadTodos]);

  const saveTodos = useCallback(async (newTodos: Todo[]) => {
    if (!Array.isArray(newTodos)) return;
    try {
      await storage.setItem(STORAGE_KEY, JSON.stringify(newTodos));
    } catch (error) {
      console.error('Failed to save todos:', error);
    }
  }, []);

  const addTodo = useCallback((title: string, priority: Todo['priority'] = 'medium') => {
    if (!title?.trim() || title.trim().length > 200) return;
    const sanitizedTitle = title.trim();
    
    const newTodo: Todo = {
      id: Date.now().toString(),
      title: sanitizedTitle,
      completed: false,
      priority,
      createdAt: new Date(),
    };
    const updatedTodos = [newTodo, ...todos];
    setTodos(updatedTodos);
    saveTodos(updatedTodos);
  }, [todos, saveTodos]);

  const toggleTodo = useCallback((id: string) => {
    if (!id?.trim()) return;
    const updatedTodos = todos.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    );
    setTodos(updatedTodos);
    saveTodos(updatedTodos);
  }, [todos, saveTodos]);

  const deleteTodo = useCallback((id: string) => {
    if (!id?.trim()) return;
    const updatedTodos = todos.filter(todo => todo.id !== id);
    setTodos(updatedTodos);
    saveTodos(updatedTodos);
  }, [todos, saveTodos]);

  const updateTodo = useCallback((id: string, updates: Partial<Todo>) => {
    if (!id?.trim() || !updates) return;
    if (updates.title && (!updates.title.trim() || updates.title.trim().length > 200)) return;
    
    const sanitizedUpdates = { ...updates };
    if (sanitizedUpdates.title) {
      sanitizedUpdates.title = sanitizedUpdates.title.trim();
    }
    
    const updatedTodos = todos.map(todo =>
      todo.id === id ? { ...todo, ...sanitizedUpdates } : todo
    );
    setTodos(updatedTodos);
    saveTodos(updatedTodos);
  }, [todos, saveTodos]);

  const filteredTodos = useMemo(() => {
    switch (filter) {
      case 'active':
        return todos.filter(todo => !todo.completed);
      case 'completed':
        return todos.filter(todo => todo.completed);
      default:
        return todos;
    }
  }, [todos, filter]);

  const stats = useMemo(() => {
    const total = todos.length;
    const completed = todos.filter(todo => todo.completed).length;
    const active = total - completed;
    return { total, completed, active };
  }, [todos]);

  return useMemo(() => ({
    todos: filteredTodos,
    filter,
    setFilter,
    isLoading,
    stats,
    addTodo,
    toggleTodo,
    deleteTodo,
    updateTodo,
  }), [filteredTodos, filter, setFilter, isLoading, stats, addTodo, toggleTodo, deleteTodo, updateTodo]);
});
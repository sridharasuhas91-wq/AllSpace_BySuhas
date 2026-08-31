import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  where,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Task, Category, UserProfile } from '../types';

export class FirestoreSyncService {
  /**
   * Subscribe to real-time task updates for a user
   */
  public static subscribeTasks(
    userId: string,
    onTasksUpdated: (tasks: Task[]) => void
  ) {
    const tasksRef = collection(db, 'users', userId, 'tasks');
    const q = query(tasksRef, orderBy('createdAt', 'desc'));

    return onSnapshot(
      q,
      (snapshot) => {
        const tasks: Task[] = [];
        snapshot.forEach((docSnap) => {
          tasks.push({ ...docSnap.data(), id: docSnap.id } as Task);
        });
        onTasksUpdated(tasks);
      },
      (error) => {
        console.warn('Firestore tasks subscription error:', error);
      }
    );
  }

  /**
   * Subscribe to real-time categories for a user
   */
  public static subscribeCategories(
    userId: string,
    onCategoriesUpdated: (categories: Category[]) => void
  ) {
    const catsRef = collection(db, 'users', userId, 'categories');
    return onSnapshot(
      catsRef,
      (snapshot) => {
        const categories: Category[] = [];
        snapshot.forEach((docSnap) => {
          categories.push({ ...docSnap.data(), id: docSnap.id } as Category);
        });
        if (categories.length > 0) {
          onCategoriesUpdated(categories);
        }
      },
      (error) => {
        console.warn('Firestore categories subscription error:', error);
      }
    );
  }

  /**
   * Save / Sync a single task to Firestore
   */
  public static async saveTask(userId: string, task: Task) {
    try {
      const taskDocRef = doc(db, 'users', userId, 'tasks', task.id);
      await setDoc(taskDocRef, task, { merge: true });
    } catch (e) {
      console.error('Error saving task to Firestore:', e);
    }
  }

  /**
   * Delete a task from Firestore
   */
  public static async deleteTask(userId: string, taskId: string) {
    try {
      const taskDocRef = doc(db, 'users', userId, 'tasks', taskId);
      await deleteDoc(taskDocRef);
    } catch (e) {
      console.error('Error deleting task from Firestore:', e);
    }
  }

  /**
   * Sync user profile to Firestore
   */
  public static async saveUserProfile(profile: UserProfile) {
    try {
      const userRef = doc(db, 'users', profile.id);
      await setDoc(userRef, profile, { merge: true });
    } catch (e) {
      console.error('Error saving user profile to Firestore:', e);
    }
  }

  /**
   * Sync a category to Firestore
   */
  public static async saveCategory(userId: string, category: Category) {
    try {
      const catRef = doc(db, 'users', userId, 'categories', category.id);
      await setDoc(catRef, category, { merge: true });
    } catch (e) {
      console.error('Error saving category to Firestore:', e);
    }
  }

  /**
   * Delete a category from Firestore
   */
  public static async deleteCategory(userId: string, categoryId: string) {
    try {
      const catRef = doc(db, 'users', userId, 'categories', categoryId);
      await deleteDoc(catRef);
    } catch (e) {
      console.error('Error deleting category from Firestore:', e);
    }
  }

  /**
   * Initial batch sync of local items to cloud if user is logging in
   */
  public static async syncLocalToCloud(
    userId: string,
    tasks: Task[],
    categories: Category[],
    profile: UserProfile
  ) {
    try {
      await this.saveUserProfile(profile);
      for (const cat of categories) {
        await this.saveCategory(userId, cat);
      }
      for (const task of tasks) {
        await this.saveTask(userId, { ...task, userId });
      }
    } catch (err) {
      console.warn('Initial cloud sync notice:', err);
    }
  }
}

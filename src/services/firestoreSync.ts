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
import { Task, Category, UserProfile, Note, Habit, DocumentItem } from '../types';

/**
 * Recursively removes all `undefined` values and handles clean object serialization for Firestore.
 * Firestore `setDoc` and `updateDoc` reject documents that contain `undefined` values.
 */
export function cleanFirestorePayload<T>(input: T): T {
  if (input === null || input === undefined) {
    return null as unknown as T;
  }
  if (Array.isArray(input)) {
    return input
      .filter((item) => item !== undefined)
      .map((item) => cleanFirestorePayload(item)) as unknown as T;
  }
  if (typeof input === 'object' && !(input instanceof Date)) {
    const result: Record<string, any> = {};
    for (const [key, value] of Object.entries(input as Record<string, any>)) {
      if (value !== undefined) {
        result[key] = cleanFirestorePayload(value);
      }
    }
    return result as T;
  }
  return input;
}

/**
 * Safely compresses large image files (e.g. phone camera scans) to clean webp/jpeg data URLs
 * before storing to prevent exceeding Firestore's 1MB single-document limit.
 */
export async function compressDocumentDataUrl(dataUrl: string, maxDimension = 1200, quality = 0.82): Promise<string> {
  if (!dataUrl.startsWith('data:image/')) {
    // Non-image file (e.g. PDF/text), return as is
    return dataUrl;
  }

  return new Promise((resolve) => {
    try {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressed = canvas.toDataURL('image/jpeg', quality);
          resolve(compressed);
        } else {
          resolve(dataUrl);
        }
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    } catch {
      resolve(dataUrl);
    }
  });
}

export class FirestoreSyncService {
  /**
   * Subscribe to real-time user profile updates (Addresses, Name, Phone, Settings)
   */
  public static subscribeUserProfile(
    userId: string,
    onProfileUpdated: (profile: UserProfile) => void
  ) {
    const userRef = doc(db, 'users', userId);
    return onSnapshot(
      userRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          const profile: UserProfile = {
            id: userId,
            name: data.name || 'User',
            email: data.email || '',
            phone: data.phone || '',
            residentialAddress: data.residentialAddress || '',
            officeAddress: data.officeAddress || '',
            avatarUrl: data.avatarUrl || undefined,
            theme: data.theme || 'light',
            soundEnabled: data.soundEnabled !== undefined ? data.soundEnabled : true,
            notificationsEnabled: data.notificationsEnabled !== undefined ? data.notificationsEnabled : true,
            timeZone: data.timeZone || 'local',
            timeFormat: data.timeFormat || '12h',
            documents: Array.isArray(data.documents) ? data.documents : [],
            createdAt: data.createdAt || new Date().toISOString(),
          };
          onProfileUpdated(profile);
        }
      },
      (error) => {
        console.warn('Firestore profile subscription error:', error);
      }
    );
  }

  /**
   * Sync user profile (including addresses & preferences) to Firestore
   */
  public static async saveUserProfile(userId: string, profile: UserProfile) {
    try {
      const userRef = doc(db, 'users', userId);
      const cleanProfile = cleanFirestorePayload({
        ...profile,
        id: userId,
      });
      await setDoc(userRef, cleanProfile, { merge: true });
    } catch (e) {
      console.error('Error saving user profile to Firestore:', e);
    }
  }

  /**
   * Subscribe to real-time documents in the user's document vault
   */
  public static subscribeDocuments(
    userId: string,
    onDocsUpdated: (docs: DocumentItem[]) => void
  ) {
    const docsRef = collection(db, 'users', userId, 'documents');
    const q = query(docsRef, orderBy('updatedAt', 'desc'));

    return onSnapshot(
      q,
      (snapshot) => {
        const docs: DocumentItem[] = [];
        snapshot.forEach((docSnap) => {
          docs.push({ ...docSnap.data(), id: docSnap.id } as DocumentItem);
        });
        if (docs.length > 0) {
          onDocsUpdated(docs);
        }
      },
      (error) => {
        console.warn('Firestore documents subscription error:', error);
      }
    );
  }

  /**
   * Save / Sync a single document item to Firestore
   */
  public static async saveDocument(userId: string, docItem: DocumentItem) {
    try {
      const docRef = doc(db, 'users', userId, 'documents', docItem.id);
      
      // If document contains an image dataUrl, compress it safely
      let processedDoc = { ...docItem };
      if (processedDoc.fileData && processedDoc.fileData.startsWith('data:image/')) {
        processedDoc.fileData = await compressDocumentDataUrl(processedDoc.fileData);
      }

      const cleanDoc = cleanFirestorePayload(processedDoc);
      await setDoc(docRef, cleanDoc, { merge: true });
    } catch (e) {
      console.error('Error saving document to Firestore:', e);
    }
  }

  /**
   * Delete a document item from Firestore
   */
  public static async deleteDocument(userId: string, docId: string) {
    try {
      const docRef = doc(db, 'users', userId, 'documents', docId);
      await deleteDoc(docRef);
    } catch (e) {
      console.error('Error deleting document from Firestore:', e);
    }
  }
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
   * Save / Sync a category to Firestore
   */
  public static async saveCategory(userId: string, category: Category) {
    try {
      const catDocRef = doc(db, 'users', userId, 'categories', category.id);
      const cleanCat = cleanFirestorePayload(category);
      await setDoc(catDocRef, cleanCat, { merge: true });
    } catch (e) {
      console.error('Error saving category to Firestore:', e);
    }
  }

  /**
   * Delete a category from Firestore
   */
  public static async deleteCategory(userId: string, categoryId: string) {
    try {
      const catDocRef = doc(db, 'users', userId, 'categories', categoryId);
      await deleteDoc(catDocRef);
    } catch (e) {
      console.error('Error deleting category from Firestore:', e);
    }
  }

  /**
   * Subscribe to real-time notes for a user
   */
  public static subscribeNotes(
    userId: string,
    onNotesUpdated: (notes: Note[]) => void
  ) {
    const notesRef = collection(db, 'users', userId, 'notes');
    const q = query(notesRef, orderBy('updatedAt', 'desc'));

    return onSnapshot(
      q,
      (snapshot) => {
        const notes: Note[] = [];
        snapshot.forEach((docSnap) => {
          notes.push({ ...docSnap.data(), id: docSnap.id } as Note);
        });
        onNotesUpdated(notes);
      },
      (error) => {
        console.warn('Firestore notes subscription error:', error);
      }
    );
  }

  /**
   * Save / Sync a note to Firestore
   */
  public static async saveNote(userId: string, note: Note) {
    try {
      const noteDocRef = doc(db, 'users', userId, 'notes', note.id);
      const cleanNote = cleanFirestorePayload(note);
      await setDoc(noteDocRef, cleanNote, { merge: true });
    } catch (e) {
      console.error('Error saving note to Firestore:', e);
    }
  }

  /**
   * Delete a note from Firestore
   */
  public static async deleteNote(userId: string, noteId: string) {
    try {
      const noteDocRef = doc(db, 'users', userId, 'notes', noteId);
      await deleteDoc(noteDocRef);
    } catch (e) {
      console.error('Error deleting note from Firestore:', e);
    }
  }

  /**
   * Subscribe to real-time habits for a user
   */
  public static subscribeHabits(
    userId: string,
    onHabitsUpdated: (habits: Habit[]) => void
  ) {
    const habitsRef = collection(db, 'users', userId, 'habits');

    return onSnapshot(
      habitsRef,
      (snapshot) => {
        const habits: Habit[] = [];
        snapshot.forEach((docSnap) => {
          habits.push({ ...docSnap.data(), id: docSnap.id } as Habit);
        });
        onHabitsUpdated(habits);
      },
      (error) => {
        console.warn('Firestore habits subscription error:', error);
      }
    );
  }

  /**
   * Save / Sync a habit to Firestore
   */
  public static async saveHabit(userId: string, habit: Habit) {
    try {
      const habitDocRef = doc(db, 'users', userId, 'habits', habit.id);
      const cleanHabit = cleanFirestorePayload(habit);
      await setDoc(habitDocRef, cleanHabit, { merge: true });
    } catch (e) {
      console.error('Error saving habit to Firestore:', e);
    }
  }

  /**
   * Delete a habit from Firestore
   */
  public static async deleteHabit(userId: string, habitId: string) {
    try {
      const habitDocRef = doc(db, 'users', userId, 'habits', habitId);
      await deleteDoc(habitDocRef);
    } catch (e) {
      console.error('Error deleting habit from Firestore:', e);
    }
  }

  /**
   * Save / Sync a single task to Firestore
   */
  public static async saveTask(userId: string, task: Task) {
    try {
      const taskDocRef = doc(db, 'users', userId, 'tasks', task.id);
      const cleanTask = cleanFirestorePayload(task);
      await setDoc(taskDocRef, cleanTask, { merge: true });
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
   * Initial batch sync of local items to cloud if user is logging in
   */
  public static async syncLocalToCloud(
    userId: string,
    tasks: Task[],
    categories: Category[],
    profile: UserProfile,
    notes: Note[] = [],
    habits: Habit[] = []
  ) {
    try {
      await this.saveUserProfile(userId, profile);
      if (profile.documents && profile.documents.length > 0) {
        for (const docItem of profile.documents) {
          await this.saveDocument(userId, docItem);
        }
      }
      for (const cat of categories) {
        await this.saveCategory(userId, cat);
      }
      for (const task of tasks) {
        await this.saveTask(userId, { ...task, userId });
      }
      for (const note of notes) {
        await this.saveNote(userId, { ...note, userId });
      }
      for (const habit of habits) {
        await this.saveHabit(userId, { ...habit, userId });
      }
    } catch (err) {
      console.warn('Initial cloud sync notice:', err);
    }
  }

  /**
   * Store a complete cloud backup snapshot in Firestore tagged with user email
   */
  public static async saveCloudBackupSnapshot(
    userId: string,
    userEmail: string,
    snapshotData: {
      profile: UserProfile;
      tasks: Task[];
      categories: Category[];
      notes?: Note[];
      habits?: Habit[];
    }
  ): Promise<boolean> {
    try {
      const timestamp = new Date().toISOString();
      const backupId = `backup-${Date.now()}`;
      const backupDocRef = doc(db, 'users', userId, 'backups', backupId);
      const payload = cleanFirestorePayload({
        id: backupId,
        userEmail,
        userId,
        createdAt: timestamp,
        profile: snapshotData.profile,
        tasks: snapshotData.tasks,
        categories: snapshotData.categories,
        notes: snapshotData.notes || [],
        habits: snapshotData.habits || [],
        taskCount: snapshotData.tasks.length,
        noteCount: snapshotData.notes?.length || 0,
        habitCount: snapshotData.habits?.length || 0,
        documentCount: snapshotData.profile.documents?.length || 0,
      });
      await setDoc(backupDocRef, payload);
      return true;
    } catch (e) {
      console.error('Error saving cloud backup snapshot:', e);
      return false;
    }
  }

  /**
   * Retrieve cloud backup snapshots
   */
  public static async getCloudBackupSnapshots(userId: string): Promise<any[]> {
    try {
      const backupsCol = collection(db, 'users', userId, 'backups');
      const q = query(backupsCol, orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      const list: any[] = [];
      snap.forEach((d) => list.push({ ...d.data(), id: d.id }));
      return list;
    } catch (e) {
      console.error('Error fetching cloud backup snapshots:', e);
      return [];
    }
  }
}

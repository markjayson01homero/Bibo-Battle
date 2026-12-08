import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { FORMATION_PRESETS, makeStarterBibos } from '../data/biboCatalog';
import type { Bibo, LadderEntry, OpponentInfo, PlayerSave } from '../types/bibo';
import { cleanBibo } from '../utils/saveCode';
import { mkUnit } from '../utils/battleEngine';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testFirestoreConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export function subscribeToAuth(cb: (user: User | null) => void): Unsubscribe {
  return onAuthStateChanged(auth, cb);
}

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutAccount(): Promise<void> {
  await signOut(auth);
}

export function createDefaultSave(uid: string, displayName: string): PlayerSave {
  return {
    uid,
    displayName: displayName.slice(0, 24) || 'Trainer',
    pot: 200,
    tro: 0,
    best: 0,
    nextId: 4,
    own: makeStarterBibos(),
    selectedTeam: [0, 1, 2],
    formationPos: FORMATION_PRESETS.top.p.slice(),
    t: Date.now(),
  };
}

function sanitizeBiboForFirestore(b: Bibo) {
  return {
    id: Math.max(0, b.id | 0),
    cl: b.cl,
    nm: String(b.nm || 'Bibo').slice(0, 12),
    br: Math.max(0, Math.min(7, b.br | 0)),
    p: { ...b.p },
    v: { ...b.v },
  };
}

export async function loadOrCreateCloudProfile(
  user: User,
  localFallbackSave?: PlayerSave
): Promise<PlayerSave> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const d = snap.data();
      const ownRaw = Array.isArray(d.own) ? d.own : [];
      const own = ownRaw.slice(0, 60).map((item, idx) => cleanBibo(item, idx + 1));
      const selectedTeam = Array.isArray(d.selectedTeam)
        ? d.selectedTeam
            .map((x) => Number(x) | 0)
            .filter((idx, i, arr) => idx >= 0 && idx < own.length && arr.indexOf(idx) === i)
            .slice(0, 3)
        : own.length >= 3
        ? [0, 1, 2]
        : [];
      const formationPos =
        Array.isArray(d.formationPos) && d.formationPos.length === 3
          ? d.formationPos.map((n) => Math.max(0, Math.min(6, Number(n) | 0)))
          : FORMATION_PRESETS.top.p.slice();
      return {
        uid: user.uid,
        displayName: String(d.displayName || user.displayName || 'Trainer').slice(0, 24),
        pot: Math.max(0, Number(d.pot) | 0),
        tro: Math.max(0, Number(d.tro) | 0),
        best: Math.max(0, Number(d.best) | 0),
        nextId: Math.max(1, Number(d.nextId) | 0),
        own,
        selectedTeam,
        formationPos,
        t: Date.now(),
      };
    }

    const initial = localFallbackSave
      ? {
          ...localFallbackSave,
          uid: user.uid,
          displayName: (user.displayName || localFallbackSave.displayName || 'Trainer').slice(0, 24),
        }
      : createDefaultSave(user.uid, user.displayName || 'Trainer');

    await setDoc(ref, {
      uid: user.uid,
      displayName: initial.displayName,
      pot: initial.pot,
      tro: initial.tro,
      best: initial.best,
      nextId: initial.nextId,
      own: initial.own.slice(0, 60).map(sanitizeBiboForFirestore),
      selectedTeam: initial.selectedTeam.slice(0, 3),
      formationPos: initial.formationPos.slice(0, 3),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return initial;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveCloudProfile(save: PlayerSave): Promise<void> {
  const user = auth.currentUser;
  if (!user || save.uid !== user.uid) return;
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    await updateDoc(ref, {
      displayName: save.displayName.slice(0, 24) || 'Trainer',
      pot: Math.max(0, Math.min(10000000, save.pot | 0)),
      tro: Math.max(0, Math.min(1000000, save.tro | 0)),
      best: Math.max(0, Math.min(10000, save.best | 0)),
      nextId: Math.max(1, Math.min(10000000, save.nextId | 0)),
      own: save.own.slice(0, 60).map(sanitizeBiboForFirestore),
      selectedTeam: save.selectedTeam.slice(0, 3),
      formationPos: save.formationPos.slice(0, 3),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function recordArenaResult(
  arenaName: string,
  trophies: number,
  result: 'win' | 'lose' | 'draw'
): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const path = `ladder/${user.uid}`;
  const ref = doc(db, 'ladder', user.uid);
  const safeName = arenaName.replace(/[^\w ]/g, '').trim().slice(0, 16) || 'Trainer';
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const d = snap.data();
      await updateDoc(ref, {
        name: safeName,
        tro: Math.max(0, trophies | 0),
        w: Math.max(0, (Number(d.w) | 0) + (result === 'win' ? 1 : 0)),
        l: Math.max(0, (Number(d.l) | 0) + (result === 'lose' ? 1 : 0)),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        uid: user.uid,
        name: safeName,
        tro: Math.max(0, trophies | 0),
        w: result === 'win' ? 1 : 0,
        l: result === 'lose' ? 1 : 0,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchLeaderboard(): Promise<LadderEntry[]> {
  if (!auth.currentUser) return [];
  const path = 'ladder';
  try {
    const q = query(
      collection(db, 'ladder'),
      where('tro', '>=', 0),
      orderBy('tro', 'desc'),
      limit(15)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const x = d.data();
      return {
        uid: String(x.uid || d.id),
        name: String(x.name || 'Trainer').slice(0, 16),
        tro: Number(x.tro) | 0,
        w: Number(x.w) | 0,
        l: Number(x.l) | 0,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function joinArenaQueue(
  arenaName: string,
  trophies: number,
  teamBibos: Bibo[],
  formationPos: number[]
): Promise<void> {
  const user = auth.currentUser;
  if (!user || teamBibos.length !== 3 || formationPos.length !== 3) return;
  const path = `queue/${user.uid}`;
  const safeName = arenaName.replace(/[^\w ]/g, '').trim().slice(0, 16) || 'Trainer';
  try {
    await setDoc(doc(db, 'queue', user.uid), {
      uid: user.uid,
      name: safeName,
      tro: Math.max(0, trophies | 0),
      team: teamBibos.map(sanitizeBiboForFirestore),
      pos: formationPos.map((n) => Math.max(0, Math.min(6, n | 0))),
      st: 'wait',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function leaveArenaQueue(): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const path = `queue/${user.uid}`;
  try {
    await deleteDoc(doc(db, 'queue', user.uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeArenaQueue(
  myUid: string,
  myTro: number,
  onUpdate: (queueCount: number, match: OpponentInfo | null) => void
): Unsubscribe {
  const path = 'queue';
  const q = query(collection(db, 'queue'), where('st', '==', 'wait'), limit(25));
  return onSnapshot(
    q,
    (snap) => {
      const candidates: { name: string; tro: number; team: unknown[]; pos: number[] }[] = [];
      snap.docs.forEach((d) => {
        if (d.id === myUid) return;
        const x = d.data();
        if (x && x.st === 'wait' && Array.isArray(x.team) && x.team.length === 3) {
          candidates.push({
            name: String(x.name || 'Player').slice(0, 16),
            tro: Number(x.tro) | 0,
            team: x.team,
            pos: Array.isArray(x.pos) ? x.pos.map((n: unknown) => Number(n) | 0) : [6, 4, 1],
          });
        }
      });

      if (candidates.length === 0) {
        onUpdate(1, null);
        return;
      }

      candidates.sort((a, b) => Math.abs(a.tro - myTro) - Math.abs(b.tro - myTro));
      const best = candidates[0];
      try {
        const units = best.team.map((raw, idx) => mkUnit(cleanBibo(raw, idx + 1), 1));
        const pos =
          best.pos.length === 3 &&
          best.pos[0] !== best.pos[1] &&
          best.pos[1] !== best.pos[2] &&
          best.pos[0] !== best.pos[2]
            ? best.pos
            : [6, 4, 1];
        onUpdate(candidates.length + 1, {
          name: best.name,
          tro: best.tro,
          units,
          pos,
        });
      } catch {
        onUpdate(candidates.length + 1, null);
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

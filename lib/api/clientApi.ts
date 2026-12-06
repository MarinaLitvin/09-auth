import type {
  Note,
  NoteTag,
  FetchNotesParams,
  FetchNotesResponse,
} from '@/types/note';
import type { User } from '@/types/user';

import { nextServer } from './api';

// ---------- Notes ----------

export interface CreateNoteData {
  title: string;
  content: string;
  tag: NoteTag;
}

export async function fetchNotes({
  page,
  search,
  tag,
}: FetchNotesParams): Promise<FetchNotesResponse> {
  const normalizedTag = !tag || tag === 'all' ? undefined : tag;

  const { data } = await nextServer.get<FetchNotesResponse>('/notes', {
    params: {
      page,
      perPage: 12,
      ...(search ? { search } : {}),
      ...(normalizedTag ? { tag: normalizedTag } : {}),
    },
  });

  return data;
}

export async function fetchNoteById(id: string): Promise<Note> {
  const { data } = await nextServer.get<Note>(`/notes/${id}`);

  return data;
}

export async function createNote(noteData: CreateNoteData): Promise<Note> {
  const { data } = await nextServer.post<Note>('/notes', noteData);

  return data;
}

export async function deleteNote(id: string): Promise<Note> {
  const { data } = await nextServer.delete<Note>(`/notes/${id}`);

  return data;
}

// ---------- Authentication ----------

export interface AuthCredentials {
  email: string;
  password: string;
}

export async function register(credentials: AuthCredentials): Promise<User> {
  const { data } = await nextServer.post<User>('/auth/register', credentials);

  return data;
}

export async function login(credentials: AuthCredentials): Promise<User> {
  const { data } = await nextServer.post<User>('/auth/login', credentials);

  return data;
}

export async function logout(): Promise<void> {
  await nextServer.post('/auth/logout');
}

export async function checkSession(): Promise<boolean> {
  const { data } = await nextServer.get<{ success: boolean }>('/auth/session');

  return data.success;
}

// ---------- User ----------

export async function getMe(): Promise<User> {
  const { data } = await nextServer.get<User>('/users/me');

  return data;
}

export async function updateMe(
  userData: Pick<User, 'username'>
): Promise<User> {
  const { data } = await nextServer.patch<User>('/users/me', userData);

  return data;
}

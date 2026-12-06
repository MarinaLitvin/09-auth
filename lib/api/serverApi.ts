import axios from 'axios';
import { cookies } from 'next/headers';

import type { Note, FetchNotesParams, FetchNotesResponse } from '@/types/note';
import type { User } from '@/types/user';

const serverApi = axios.create({
  baseURL: process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}/api`
    : 'http://localhost:3000/api',
  withCredentials: true,
});

async function getCookieHeader(): Promise<string> {
  const cookieStore = await cookies();

  return cookieStore.toString();
}

// ---------- Notes ----------

export async function fetchNotes({
  page,
  search,
  tag,
}: FetchNotesParams): Promise<FetchNotesResponse> {
  const cookieHeader = await getCookieHeader();

  const normalizedTag = !tag || tag === 'all' ? undefined : tag;

  const { data } = await serverApi.get<FetchNotesResponse>('/notes', {
    params: {
      page,
      perPage: 12,
      ...(search ? { search } : {}),
      ...(normalizedTag ? { tag: normalizedTag } : {}),
    },
    headers: {
      Cookie: cookieHeader,
    },
  });

  return data;
}

export async function fetchNoteById(id: string): Promise<Note> {
  const cookieHeader = await getCookieHeader();

  const { data } = await serverApi.get<Note>(`/notes/${id}`, {
    headers: {
      Cookie: cookieHeader,
    },
  });

  return data;
}

// ---------- Authentication ----------

export async function checkSession(): Promise<User | null> {
  const cookieHeader = await getCookieHeader();

  const { data } = await serverApi.get<User | null>('/auth/session', {
    headers: {
      Cookie: cookieHeader,
    },
  });

  return data ?? null;
}

export async function getMe(): Promise<User> {
  const cookieHeader = await getCookieHeader();

  console.log('SERVER getMe: started');
  console.log('SERVER getMe: cookies present', Boolean(cookieHeader));

  try {
    const { data } = await serverApi.get<User>('/users/me', {
      headers: {
        Cookie: cookieHeader,
      },
    });

    console.log('SERVER getMe: success');

    return data;
  } catch (error) {
    console.error('SERVER getMe: failed', error);
    throw error;
  }
}

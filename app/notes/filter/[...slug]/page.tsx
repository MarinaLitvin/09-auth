import { Suspense } from 'react';
import type { Metadata } from 'next';

import {
  HydrationBoundary,
  QueryClient,
  dehydrate,
} from '@tanstack/react-query';

import { fetchNotes } from '@/lib/api';
import NotesClient from './Notes.client';

const PER_PAGE = 12;

type Props = {
  params: Promise<{ slug?: string[] }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;

  const filterName =
    !slug || slug[0] === 'all'
      ? 'All notes'
      : slug[0].charAt(0).toUpperCase() + slug[0].slice(1);

  const title = `${filterName} | NoteHub`;

  const description =
    filterName === 'All notes'
      ? 'Browse and manage all your notes in NoteHub.'
      : `Browse and manage your ${filterName.toLowerCase()} notes in NoteHub.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `https://notehub.com/notes/filter/${slug?.join('/') ?? 'all'}`,
      images: [
        {
          url: 'https://ac.goit.global/fullstack/react/notehub-og-meta.jpg',
          width: 1200,
          height: 630,
          alt: 'NoteHub notes',
        },
      ],
    },
  };
}

const FilteredNotesContent = async ({ params }: Props) => {
  const { slug } = await params;
  const tag = slug?.[0] === 'all' ? undefined : slug?.[0];

  const queryClient = new QueryClient();

  await queryClient.prefetchQuery({
    queryKey: ['notes', 1, '', tag ?? 'all'],
    queryFn: () =>
      fetchNotes({
        page: 1,
        perPage: PER_PAGE,
        search: '',
        tag,
      }),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <NotesClient key={tag} tag={tag ?? 'all'} />
    </HydrationBoundary>
  );
};

export default function NotesPage({ params }: Props) {
  return (
    <Suspense fallback={<p>Loading notes...</p>}>
      <FilteredNotesContent params={params} />
    </Suspense>
  );
}

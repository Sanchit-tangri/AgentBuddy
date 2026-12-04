import { Track } from '../../types/curriculum.types';

export const fullstackWebTrack: Track = {
  id: 'fullstack-web',
  title: 'Full-Stack Web',
  description: 'Modern web fundamentals from semantic HTML to Next.js App Router.',
  recommendedTier: 'coding',
  topics: [
    {
      id: 'web-html',
      trackId: 'fullstack-web',
      title: 'HTML5 & Semantic Markup',
      summary: 'Semantic landmarks, accessibility attributes, and form validation.',
      gfgUrl: 'https://www.geeksforgeeks.org/html-tutorial/',
      problemStatement:
        'Write a semantic `<article>` card with a `<header>`, accessible `<button>`, and a labeled email `<form>` input.',
      supportedLanguages: ['html'],
      starterCode: {
        html: `<section>\n  <!-- TODO: build semantic article and accessible form -->\n</section>`,
      },
    },
    {
      id: 'web-css',
      trackId: 'fullstack-web',
      title: 'CSS Layout (Flexbox & Grid)',
      summary: 'Box model, Flexbox alignment, CSS Grid tracks, and responsive media queries.',
      gfgUrl: 'https://www.geeksforgeeks.org/css-tutorial/',
      problemStatement:
        'Create a responsive `.layout` class using CSS Grid that shows 1 column on mobile and a 260px sidebar + fluid main pane on desktop.',
      supportedLanguages: ['css'],
      starterCode: {
        css: `.layout {\n  /* TODO: responsive sidebar + main grid */\n}`,
      },
    },
    {
      id: 'web-tailwind',
      trackId: 'fullstack-web',
      title: 'Tailwind CSS',
      summary: 'Utility-first styling, responsive prefixes, and dark-mode design tokens.',
      gfgUrl: 'https://www.geeksforgeeks.org/tailwind-css/',
      problemStatement:
        'Build a dark-mode status bar component using Tailwind utilities with a 1px border (`#232730`), `#16191F` surface, and responsive flex layout.',
      supportedLanguages: ['tailwind'],
      starterCode: {
        tailwind: `<div class="">\n  <!-- TODO: style dark status bar with Tailwind utilities -->\n</div>`,
      },
    },
    {
      id: 'web-javascript',
      trackId: 'fullstack-web',
      title: 'JavaScript (ES6+ & Async)',
      summary: 'Closures, event loop, Promises, async/await, and array transformations.',
      gfgUrl: 'https://www.geeksforgeeks.org/javascript/',
      problemStatement:
        'Write an async `fetchWithRetry(url, retries)` helper that retries failed fetch calls with exponential backoff.',
      supportedLanguages: ['javascript'],
      starterCode: {
        javascript: `async function fetchWithRetry(url, retries = 3) {\n  // TODO: implement retry with error handling\n}`,
      },
    },
    {
      id: 'web-typescript',
      trackId: 'fullstack-web',
      title: 'TypeScript',
      summary: 'Interfaces, union types, generics, type narrowing, and strict null safety.',
      gfgUrl: 'https://www.geeksforgeeks.org/typescript/',
      problemStatement:
        'Implement a generic `Result<T, E>` discriminated union and a `unwrapOr` helper function with strict TypeScript types.',
      supportedLanguages: ['typescript'],
      starterCode: {
        typescript: `type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };\n\nfunction unwrapOr<T, E>(result: Result<T, E>, fallback: T): T {\n  // TODO: narrow union safely\n}`,
      },
    },
    {
      id: 'web-react',
      trackId: 'fullstack-web',
      title: 'React',
      summary: 'Component composition, hooks (`useState`, `useEffect`, `useCallback`), and state lifting.',
      gfgUrl: 'https://www.geeksforgeeks.org/reactjs-tutorials/',
      problemStatement:
        'Build a `useDebounce<T>(value: T, delayMs: number)` custom hook that cleans up its timer on unmount or value change.',
      supportedLanguages: ['react'],
      starterCode: {
        react: `import { useEffect, useState } from 'react';\n\nexport function useDebounce<T>(value: T, delayMs: number): T {\n  // TODO: implement debounced state with cleanup\n  return value;\n}`,
      },
    },
    {
      id: 'web-nextjs',
      trackId: 'fullstack-web',
      title: 'Next.js (App Router)',
      summary: 'Server vs Client Components, dynamic routes, data fetching, and layouts.',
      gfgUrl: 'https://www.geeksforgeeks.org/nextjs/',
      problemStatement:
        'Create an App Router dynamic page `TopicPage({ params })` that awaits `params.id` and renders a 404 fallback via `notFound()` when missing.',
      supportedLanguages: ['nextjs'],
      starterCode: {
        nextjs: `import { notFound } from 'next/navigation';\n\nexport default async function TopicPage({ params }: { params: Promise<{ id: string }> }) {\n  // TODO: await params and handle missing topic\n}`,
      },
    },
  ],
};

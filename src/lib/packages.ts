import type { TrackedPackage, Category } from '../types';

export const PACKAGES: TrackedPackage[] = [
  // Frontend
  { name: 'react', category: 'Frontend' },
  { name: 'vue', category: 'Frontend' },
  { name: '@sveltejs/kit', category: 'Frontend' },
  { name: 'solid-js', category: 'Frontend' },
  { name: 'preact', category: 'Frontend' },
  { name: 'htmx.org', category: 'Frontend' },

  // Backend / Fullstack
  { name: 'express', category: 'Backend' },
  { name: 'fastify', category: 'Backend' },
  { name: 'next', category: 'Backend' },
  { name: '@remix-run/react', category: 'Backend' },
  { name: 'hono', category: 'Backend' },
  { name: 'nestjs', category: 'Backend' },

  // Build / Tooling
  { name: 'vite', category: 'Build/Tooling' },
  { name: 'esbuild', category: 'Build/Tooling' },
  { name: 'webpack', category: 'Build/Tooling' },
  { name: 'turbo', category: 'Build/Tooling' },
  { name: 'rollup', category: 'Build/Tooling' },
  { name: '@biomejs/biome', category: 'Build/Tooling' },

  // Data / ORM
  { name: 'prisma', category: 'Data/ORM' },
  { name: 'drizzle-orm', category: 'Data/ORM' },
  { name: 'mongoose', category: 'Data/ORM' },
  { name: '@sequelize/core', category: 'Data/ORM' },

  // Runtime / Language
  { name: 'bun', category: 'Runtime' },
  { name: 'deno', category: 'Runtime' },
];

export const CATEGORIES: Category[] = [
  'Frontend',
  'Backend',
  'Build/Tooling',
  'Data/ORM',
  'Runtime',
];

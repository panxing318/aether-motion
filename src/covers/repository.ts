import { clean, limits, type Cover } from './core';

export function repoPath(input: string) {
  const cleanPath = input
    .trim()
    .replace(/^https?:\/\/github\.com\//i, '')
    .replace(/\/$/, '')
    .replace(/\.git$/i, '');
  return /^[a-z\d][a-z\d-]{0,38}\/[a-z\d_.-]{1,100}$/i.test(cleanPath) &&
    !/^\.{1,2}$/.test(cleanPath.split('/')[1])
    ? cleanPath
    : null;
}

export async function importRepo(
  path: string,
  signal: AbortSignal,
): Promise<Pick<Cover, 'label' | 'title' | 'subtitle'>> {
  const slug = repoPath(path);
  if (!slug) throw Error('Expected owner/repository');
  const res = await fetch('https://api.github.com/repos/' + slug, {
    credentials: 'omit',
    signal,
    referrerPolicy: 'no-referrer',
  });
  if (!res.ok) throw Error('Repository unavailable');
  const repo = await res.json();
  if (typeof repo.name !== 'string' || typeof repo.owner?.login !== 'string') throw Error('Missing metadata');
  const label = [repo.owner.login, repo.language].filter(Boolean).join('   /   ');
  const text = String(repo.description ?? '');
  const suffix = Array.from(text).length > limits.subtitle ? '…' : '';
  return {
    title: clean(repo.name, limits.title),
    label: clean(label, limits.label),
    subtitle: clean(text, limits.subtitle - suffix.length).trimEnd() + suffix,
  };
}

/**
 * Public GitHub reads only — no token, no OAuth, no rate-limit headaches worth
 * worrying about at one user's usage. Everything here works on a public repo.
 */

export interface RepoSummary {
  name: string;
  fullName: string;
  description: string | null;
  language: string | null;
  stars: number;
  topics: string[];
  updatedAt: string;
  homepage: string | null;
}

/** Accepts "user/repo", a full URL, or a URL with a trailing .git / path. */
export function normaliseRepo(input: string): string | null {
  const raw = (input || '').trim();
  if (!raw) return null;

  const urlMatch = raw.match(/github\.com[/:]([^/]+)\/([^/#?]+)/i);
  if (urlMatch) {
    return `${urlMatch[1]}/${urlMatch[2].replace(/\.git$/i, '')}`;
  }

  const plain = raw.replace(/^\/+|\/+$/g, '');
  if (/^[\w.-]+\/[\w.-]+$/.test(plain)) return plain.replace(/\.git$/i, '');
  return null;
}

export function repoUrl(repo: string): string {
  return `https://github.com/${repo}`;
}

class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/**
 * Fetches a file from a repo's default-ish branch.
 * Tries the given branch, then the other common default, because half of
 * college repos are `master` and half are `main`.
 */
export async function fetchRepoFile(
  repo: string,
  path: string,
  branch = 'main',
): Promise<{ content: string; branch: string }> {
  const candidates = branch === 'main' ? ['main', 'master'] : [branch, 'main', 'master'];
  const tried = new Set<string>();
  let lastStatus = 0;

  for (const b of candidates) {
    if (tried.has(b)) continue;
    tried.add(b);

    const url = `https://raw.githubusercontent.com/${repo}/${b}/${path.replace(/^\/+/, '')}`;
    let res: Response;
    try {
      res = await fetch(url);
    } catch {
      throw new HttpError(0, "Couldn't reach GitHub — you may be offline.");
    }
    if (res.ok) return { content: await res.text(), branch: b };
    lastStatus = res.status;
  }

  if (lastStatus === 404) {
    throw new HttpError(
      404,
      `No ${path} found in ${repo}. Check the path, and that the repo is public.`,
    );
  }
  throw new HttpError(lastStatus, `GitHub returned ${lastStatus} for ${repo}/${path}.`);
}

/** Lists a user's public repos, most recently pushed first. */
export async function fetchUserRepos(user: string): Promise<RepoSummary[]> {
  const res = await fetch(
    `https://api.github.com/users/${encodeURIComponent(user)}/repos?per_page=100&sort=pushed`,
    { headers: { Accept: 'application/vnd.github+json' } },
  );

  if (res.status === 404) throw new HttpError(404, `No GitHub user called "${user}".`);
  if (res.status === 403) {
    throw new HttpError(
      403,
      'GitHub is rate-limiting anonymous requests right now. Try again in a few minutes.',
    );
  }
  if (!res.ok) throw new HttpError(res.status, `GitHub returned ${res.status}.`);

  const json = (await res.json()) as any[];
  return json
    .filter((r) => !r.fork)
    .map((r) => ({
      name: r.name,
      fullName: r.full_name,
      description: r.description,
      language: r.language,
      stars: r.stargazers_count ?? 0,
      topics: r.topics ?? [],
      updatedAt: r.pushed_at ?? r.updated_at,
      homepage: r.homepage || null,
    }));
}

/**
 * Rewrites relative image/link paths in a README so they resolve against the
 * repo rather than against this app, which is the usual reason a pulled README
 * shows broken images.
 */
export function absolutiseMarkdown(md: string, repo: string, branch: string): string {
  const rawBase = `https://raw.githubusercontent.com/${repo}/${branch}/`;
  const pageBase = `https://github.com/${repo}/blob/${branch}/`;

  return md
    .replace(/!\[([^\]]*)\]\((?!https?:|data:|#)([^)]+)\)/g, (_m, alt, path) => {
      return `![${alt}](${rawBase}${String(path).replace(/^\.?\//, '')})`;
    })
    .replace(/(?<!!)\[([^\]]*)\]\((?!https?:|mailto:|#)([^)]+)\)/g, (_m, text, path) => {
      return `[${text}](${pageBase}${String(path).replace(/^\.?\//, '')})`;
    });
}

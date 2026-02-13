export type Difficulty = 'beginner' | 'intermediate' | 'advanced';
export type Topic =
  | 'files'
  | 'text'
  | 'permissions'
  | 'processes'
  | 'networking'
  | 'git'
  | 'pipes'
  | 'search';

export interface Challenge {
  id: string;
  topic: Topic;
  difficulty: Difficulty;
  title: string;
  description: string;
  /** Example expected answer(s) — used for local validation */
  expectedAnswers: string[];
  /** Hint shown before asking Copilot */
  hint: string;
  /** Explanation shown after answering */
  explanation: string;
}

export const TOPICS: Record<Topic, string> = {
  files: 'File Management',
  text: 'Text Processing',
  permissions: 'Permissions & Ownership',
  processes: 'Process Management',
  networking: 'Networking',
  git: 'Git',
  pipes: 'Pipes & Redirection',
  search: 'Search & Find',
};

export const CHALLENGES: Challenge[] = [
  // ── FILES: Beginner ────────────────────────────────────────────────
  {
    id: 'files-01',
    topic: 'files',
    difficulty: 'beginner',
    title: 'List all files',
    description: 'List all files and directories in the current directory, including hidden ones.',
    expectedAnswers: ['ls -a', 'ls -la', 'ls -al', 'ls --all'],
    hint: 'The `ls` command lists files. There\'s a flag for showing hidden files.',
    explanation: '`ls -a` shows all entries including those starting with `.` (hidden files). Adding `-l` gives a long listing format.',
  },
  {
    id: 'files-02',
    topic: 'files',
    difficulty: 'beginner',
    title: 'Create nested directories',
    description: 'Create the directory structure `project/src/utils` in one command, including any parent directories that don\'t exist.',
    expectedAnswers: ['mkdir -p project/src/utils'],
    hint: 'The `mkdir` command creates directories. There\'s a flag for creating parent directories.',
    explanation: '`mkdir -p` creates parent directories as needed. Without `-p`, it would fail if `project/` or `project/src/` don\'t exist.',
  },
  {
    id: 'files-03',
    topic: 'files',
    difficulty: 'beginner',
    title: 'Copy a file',
    description: 'Copy the file `config.json` to a backup called `config.json.bak`.',
    expectedAnswers: ['cp config.json config.json.bak'],
    hint: 'The `cp` command copies files. Syntax: `cp source destination`.',
    explanation: '`cp config.json config.json.bak` creates an exact copy with a new name. This is a common pattern for creating backups before editing.',
  },
  {
    id: 'files-04',
    topic: 'files',
    difficulty: 'intermediate',
    title: 'Find large files',
    description: 'Find all files larger than 100MB in the current directory and subdirectories.',
    expectedAnswers: ['find . -size +100M', 'find . -type f -size +100M'],
    hint: 'The `find` command can filter by file size using the `-size` flag.',
    explanation: '`find . -type f -size +100M` finds all regular files (`-type f`) larger than 100 megabytes. The `+` means "greater than".',
  },
  {
    id: 'files-05',
    topic: 'files',
    difficulty: 'intermediate',
    title: 'Disk usage summary',
    description: 'Show the total disk usage of the current directory in human-readable format.',
    expectedAnswers: ['du -sh .', 'du -sh', 'du -hs .', 'du -hs'],
    hint: 'The `du` command reports disk usage. There are flags for summary and human-readable output.',
    explanation: '`du -sh` shows a summary (`-s`) in human-readable format (`-h`, e.g., 4.2G instead of bytes).',
  },
  {
    id: 'files-06',
    topic: 'files',
    difficulty: 'advanced',
    title: 'Sync directories',
    description: 'Synchronize the contents of `src/` to `backup/` using rsync, preserving permissions and only copying changed files.',
    expectedAnswers: ['rsync -av src/ backup/', 'rsync -a src/ backup/', 'rsync -avz src/ backup/'],
    hint: 'The `rsync` command is designed for efficient file synchronization. The `-a` flag enables archive mode.',
    explanation: '`rsync -av src/ backup/` uses archive mode (`-a`) which preserves permissions, timestamps, symlinks, etc. The `-v` flag gives verbose output. The trailing `/` on `src/` means "contents of src" rather than "the src directory itself".',
  },

  // ── TEXT: Beginner ─────────────────────────────────────────────────
  {
    id: 'text-01',
    topic: 'text',
    difficulty: 'beginner',
    title: 'Count lines in a file',
    description: 'Count the number of lines in the file `data.txt`.',
    expectedAnswers: ['wc -l data.txt', 'wc -l < data.txt', 'cat data.txt | wc -l'],
    hint: 'The `wc` command counts words, lines, and characters. There\'s a flag for lines only.',
    explanation: '`wc -l data.txt` counts and displays the number of newline characters in the file, effectively giving you the line count.',
  },
  {
    id: 'text-02',
    topic: 'text',
    difficulty: 'beginner',
    title: 'View first lines',
    description: 'Display the first 20 lines of the file `server.log`.',
    expectedAnswers: ['head -n 20 server.log', 'head -20 server.log'],
    hint: 'The `head` command shows the beginning of a file. You can specify how many lines.',
    explanation: '`head -n 20 server.log` displays the first 20 lines. Without `-n`, `head` defaults to 10 lines.',
  },
  {
    id: 'text-03',
    topic: 'text',
    difficulty: 'intermediate',
    title: 'Replace text in file',
    description: 'Replace all occurrences of "localhost" with "0.0.0.0" in the file `config.yml` in-place.',
    expectedAnswers: [
      "sed -i 's/localhost/0.0.0.0/g' config.yml",
      "sed -i'' 's/localhost/0.0.0.0/g' config.yml",
      "sed -i 's|localhost|0.0.0.0|g' config.yml",
    ],
    hint: 'The `sed` command is a stream editor. The `s` command substitutes text, and `-i` edits in place.',
    explanation: "`sed -i 's/localhost/0.0.0.0/g' config.yml` — `-i` means in-place edit, `s/old/new/g` substitutes all occurrences (`g` = global) on each line.",
  },
  {
    id: 'text-04',
    topic: 'text',
    difficulty: 'intermediate',
    title: 'Extract a column',
    description: 'Extract the second column from a CSV file `users.csv` (comma-separated).',
    expectedAnswers: [
      "cut -d',' -f2 users.csv",
      "cut -d, -f2 users.csv",
      "awk -F',' '{print $2}' users.csv",
      "awk -F, '{print $2}' users.csv",
    ],
    hint: 'Both `cut` and `awk` can extract columns. You need to specify the delimiter.',
    explanation: "`cut -d',' -f2 users.csv` sets comma as delimiter (`-d','`) and selects field 2 (`-f2`). Alternatively, `awk -F, '{print $2}'` does the same.",
  },
  {
    id: 'text-05',
    topic: 'text',
    difficulty: 'advanced',
    title: 'Unique sorted counts',
    description: 'Count the frequency of each word in `words.txt`, sort by frequency (most common first), and show the top 10.',
    expectedAnswers: [
      "cat words.txt | tr ' ' '\\n' | sort | uniq -c | sort -rn | head -10",
      "tr ' ' '\\n' < words.txt | sort | uniq -c | sort -rn | head -10",
      "cat words.txt | tr -s ' ' '\\n' | sort | uniq -c | sort -rn | head",
    ],
    hint: 'You\'ll need to chain several commands: split words onto separate lines, sort them, count unique occurrences, then sort by count.',
    explanation: 'This pipeline: 1) `tr` splits words onto lines, 2) `sort` alphabetizes (required by `uniq`), 3) `uniq -c` counts consecutive identical lines, 4) `sort -rn` sorts numerically in reverse, 5) `head -10` shows top 10.',
  },

  // ── PERMISSIONS ────────────────────────────────────────────────────
  {
    id: 'perm-01',
    topic: 'permissions',
    difficulty: 'beginner',
    title: 'Make a script executable',
    description: 'Make the file `deploy.sh` executable for the file owner.',
    expectedAnswers: ['chmod u+x deploy.sh', 'chmod +x deploy.sh', 'chmod 755 deploy.sh', 'chmod 700 deploy.sh'],
    hint: 'The `chmod` command changes file permissions. You can add execute permission with `+x`.',
    explanation: '`chmod +x deploy.sh` adds execute permission. `u+x` is more precise — it adds execute only for the user (owner). Numeric mode `755` means rwx for owner, rx for group and others.',
  },
  {
    id: 'perm-02',
    topic: 'permissions',
    difficulty: 'intermediate',
    title: 'Change ownership',
    description: 'Change the owner of all files in `/var/www` to user `www-data` and group `www-data`, recursively.',
    expectedAnswers: [
      'chown -R www-data:www-data /var/www',
      'chown -R www-data:www-data /var/www/',
    ],
    hint: 'The `chown` command changes ownership. Use `user:group` syntax and a flag for recursive.',
    explanation: '`chown -R www-data:www-data /var/www` recursively (`-R`) changes both user and group ownership. The `user:group` syntax sets both at once.',
  },

  // ── PROCESSES ──────────────────────────────────────────────────────
  {
    id: 'proc-01',
    topic: 'processes',
    difficulty: 'beginner',
    title: 'Find a process',
    description: 'Find all running processes that contain "node" in their name.',
    expectedAnswers: ['ps aux | grep node', 'pgrep -a node', 'pgrep -l node', 'ps -ef | grep node'],
    hint: 'Combine `ps` to list processes with `grep` to filter, or use `pgrep`.',
    explanation: '`ps aux | grep node` lists all processes (`aux`) and filters for "node". `pgrep -a node` is a cleaner alternative that directly searches process names.',
  },
  {
    id: 'proc-02',
    topic: 'processes',
    difficulty: 'intermediate',
    title: 'Kill by port',
    description: 'Find and kill the process listening on port 3000.',
    expectedAnswers: [
      "kill $(lsof -t -i:3000)",
      'lsof -i:3000 | awk \'NR>1{print $2}\' | xargs kill',
      "fuser -k 3000/tcp",
    ],
    hint: 'First identify the process using a port (`lsof` or `fuser`), then kill it.',
    explanation: '`lsof -t -i:3000` finds the PID of the process on port 3000 (`-t` outputs just the PID). Wrapping it in `kill $(...)` kills that process. `fuser -k 3000/tcp` does both steps in one command.',
  },
  {
    id: 'proc-03',
    topic: 'processes',
    difficulty: 'advanced',
    title: 'Run in background with logging',
    description: 'Run `./server.sh` in the background, redirect both stdout and stderr to `server.log`, and make it survive terminal close.',
    expectedAnswers: [
      'nohup ./server.sh > server.log 2>&1 &',
      'nohup ./server.sh &> server.log &',
    ],
    hint: '`nohup` prevents a process from being killed when the terminal closes. Combine with redirection and `&`.',
    explanation: '`nohup` ignores the hangup signal. `> server.log` redirects stdout, `2>&1` redirects stderr to the same file, and `&` runs it in the background. The process persists even after you close the terminal.',
  },

  // ── NETWORKING ─────────────────────────────────────────────────────
  {
    id: 'net-01',
    topic: 'networking',
    difficulty: 'beginner',
    title: 'Download a file',
    description: 'Download the file at `https://example.com/data.json` and save it to the current directory.',
    expectedAnswers: [
      'curl -O https://example.com/data.json',
      'curl -o data.json https://example.com/data.json',
      'wget https://example.com/data.json',
    ],
    hint: 'Both `curl` and `wget` can download files. `curl` needs a flag to save to a file.',
    explanation: '`curl -O` saves the file with its remote name. `wget` does this by default. `curl -o filename` lets you specify a custom name.',
  },
  {
    id: 'net-02',
    topic: 'networking',
    difficulty: 'intermediate',
    title: 'Check open ports',
    description: 'List all open TCP ports on the local machine that are in the LISTEN state.',
    expectedAnswers: [
      'ss -tlnp',
      'ss -tln',
      'netstat -tlnp',
      'netstat -tln',
    ],
    hint: 'The `ss` (or older `netstat`) command shows socket statistics. Filter for TCP and listening state.',
    explanation: '`ss -tlnp` shows TCP (`-t`) sockets in listening state (`-l`), with numeric ports (`-n`) and process info (`-p`). It\'s the modern replacement for `netstat`.',
  },

  // ── GIT ────────────────────────────────────────────────────────────
  {
    id: 'git-01',
    topic: 'git',
    difficulty: 'beginner',
    title: 'Undo last commit (keep changes)',
    description: 'Undo the last git commit but keep the changes staged.',
    expectedAnswers: ['git reset --soft HEAD~1', 'git reset --soft HEAD^'],
    hint: 'The `git reset` command can move HEAD back. There\'s a mode that keeps changes staged.',
    explanation: '`git reset --soft HEAD~1` moves HEAD back one commit. `--soft` keeps all changes in the staging area so you can re-commit. `HEAD~1` and `HEAD^` both refer to the parent commit.',
  },
  {
    id: 'git-02',
    topic: 'git',
    difficulty: 'intermediate',
    title: 'Search commit messages',
    description: 'Search git history for all commits whose message contains the word "refactor".',
    expectedAnswers: [
      'git log --grep="refactor"',
      "git log --grep='refactor'",
      'git log --grep=refactor',
      'git log --all --grep="refactor"',
    ],
    hint: 'The `git log` command has a flag for searching commit messages.',
    explanation: '`git log --grep="refactor"` searches commit messages for the given pattern. Add `--all` to search across all branches, or `-i` for case-insensitive search.',
  },
  {
    id: 'git-03',
    topic: 'git',
    difficulty: 'advanced',
    title: 'Interactive rebase',
    description: 'Start an interactive rebase to squash the last 5 commits into one.',
    expectedAnswers: ['git rebase -i HEAD~5'],
    hint: 'Interactive rebase lets you rewrite commit history. You specify how far back to go.',
    explanation: '`git rebase -i HEAD~5` opens an editor showing the last 5 commits. You can change `pick` to `squash` (or `s`) on commits you want to combine. Save and close to complete the squash.',
  },

  // ── PIPES ──────────────────────────────────────────────────────────
  {
    id: 'pipes-01',
    topic: 'pipes',
    difficulty: 'beginner',
    title: 'Sort and deduplicate',
    description: 'Read `names.txt`, sort the lines alphabetically, and remove duplicates.',
    expectedAnswers: ['sort -u names.txt', 'sort names.txt | uniq', 'cat names.txt | sort -u', 'cat names.txt | sort | uniq'],
    hint: 'The `sort` command can sort and has a flag for unique. Or combine `sort` with `uniq`.',
    explanation: '`sort -u names.txt` sorts and removes duplicates in one step (`-u` = unique). Alternatively, `sort | uniq` pipes sorted output to `uniq` which removes consecutive duplicate lines.',
  },
  {
    id: 'pipes-02',
    topic: 'pipes',
    difficulty: 'intermediate',
    title: 'Process substitution',
    description: 'Compare the sorted contents of `file1.txt` and `file2.txt` using `diff`, without creating temporary files.',
    expectedAnswers: [
      'diff <(sort file1.txt) <(sort file2.txt)',
    ],
    hint: 'Process substitution `<(command)` lets you treat command output as a file.',
    explanation: '`diff <(sort file1.txt) <(sort file2.txt)` uses process substitution to create temporary file descriptors from the sorted output. This avoids creating intermediate temp files.',
  },

  // ── SEARCH ─────────────────────────────────────────────────────────
  {
    id: 'search-01',
    topic: 'search',
    difficulty: 'beginner',
    title: 'Search file contents',
    description: 'Search for the word "ERROR" in all `.log` files in the current directory.',
    expectedAnswers: ['grep "ERROR" *.log', "grep 'ERROR' *.log", 'grep ERROR *.log'],
    hint: 'The `grep` command searches file contents for patterns.',
    explanation: '`grep "ERROR" *.log` searches for the literal string "ERROR" in all files matching `*.log` in the current directory.',
  },
  {
    id: 'search-02',
    topic: 'search',
    difficulty: 'intermediate',
    title: 'Recursive search',
    description: 'Recursively search for the string "TODO" in all `.js` files under the `src/` directory, showing line numbers.',
    expectedAnswers: [
      'grep -rn "TODO" src/ --include="*.js"',
      "grep -rn 'TODO' src/ --include='*.js'",
      'grep -rn "TODO" --include="*.js" src/',
      "grep -rnl 'TODO' src/ --include='*.js'",
    ],
    hint: 'The `grep` command has flags for recursive search (`-r`), line numbers (`-n`), and file pattern filtering (`--include`).',
    explanation: '`grep -rn "TODO" src/ --include="*.js"` searches recursively (`-r`) with line numbers (`-n`), limited to `.js` files. This is essential for navigating large codebases.',
  },
  {
    id: 'search-03',
    topic: 'search',
    difficulty: 'advanced',
    title: 'Find and execute',
    description: 'Find all `.tmp` files in `/var` modified more than 7 days ago and delete them.',
    expectedAnswers: [
      'find /var -name "*.tmp" -mtime +7 -delete',
      "find /var -name '*.tmp' -mtime +7 -delete",
      "find /var -name '*.tmp' -mtime +7 -exec rm {} \\;",
      'find /var -name "*.tmp" -mtime +7 -exec rm {} \\;',
      'find /var -name "*.tmp" -mtime +7 -exec rm {} +',
    ],
    hint: 'The `find` command can filter by name, modification time, and execute actions on results.',
    explanation: '`find /var -name "*.tmp" -mtime +7 -delete` finds files matching `*.tmp` modified more than 7 days ago (`+7`) and deletes them. `-exec rm {} \\;` is an alternative to `-delete`.',
  },
];

export function getChallengesByTopic(topic: Topic): Challenge[] {
  return CHALLENGES.filter((c) => c.topic === topic);
}

export function getChallengesByDifficulty(difficulty: Difficulty): Challenge[] {
  return CHALLENGES.filter((c) => c.difficulty === difficulty);
}

export function getChallenge(id: string): Challenge | undefined {
  return CHALLENGES.find((c) => c.id === id);
}

export function getRandomChallenge(
  topic?: Topic,
  difficulty?: Difficulty,
  excludeIds?: string[]
): Challenge | undefined {
  let pool = [...CHALLENGES];
  if (topic) pool = pool.filter((c) => c.topic === topic);
  if (difficulty) pool = pool.filter((c) => c.difficulty === difficulty);
  if (excludeIds) pool = pool.filter((c) => !excludeIds.includes(c.id));
  if (pool.length === 0) return undefined;
  return pool[Math.floor(Math.random() * pool.length)];
}

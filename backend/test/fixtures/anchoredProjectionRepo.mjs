// Temporary synthetic Git repository. A test anchor is not an approved historical source.
import { execFileSync } from 'node:child_process';
import { makeSupportingRepo } from './wave3SupportingRepo.mjs';
export function makeAnchoredProjectionRepo() {
    const repo = makeSupportingRepo();
    const git = args => execFileSync('git', ['-c', 'commit.gpgsign=false', ...args], { cwd: repo.root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
    git(['init', '-q']); git(['add', '.']);
    git(['-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '-qm', 'synthetic source baseline']);
    return { ...repo, git, base: git(['rev-parse', 'HEAD']) };
}

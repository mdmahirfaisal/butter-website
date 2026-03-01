import { execSync } from 'child_process';
import { writeFileSync } from 'fs';

// Get the last committed version of the dashboard page from git
try {
  const result = execSync('git show HEAD:app/dashboard/page.tsx', { 
    cwd: '/vercel/share/v0-project',
    encoding: 'utf-8',
    maxBuffer: 1024 * 1024 * 5
  });
  writeFileSync('/vercel/share/v0-project/app/dashboard/page.tsx', result);
  console.log('Successfully restored dashboard page from last git commit');
  console.log(`File length: ${result.length} chars, ${result.split('\n').length} lines`);
} catch (e) {
  console.error('Error:', e.message);
  // Try listing commits
  try {
    const log = execSync('git log --oneline -5', { cwd: '/vercel/share/v0-project', encoding: 'utf-8' });
    console.log('Recent commits:', log);
  } catch (e2) {
    console.error('Git log error:', e2.message);
  }
}

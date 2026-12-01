import { spawn } from 'node:child_process';

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const services = [
  ['frontend', ['--prefix', 'frontend', 'run', 'dev']],
  ['backend', ['--prefix', 'backend', 'run', 'dev']],
];
let stopping = false;

const children = services.map(([name, args]) => {
  const command = [npm, ...args].join(' ');
  const child = spawn(command, { stdio: 'inherit', shell: true });
  child.on('error', (error) => {
    console.error(`[${name}] gagal dijalankan: ${error.message}`);
    stopAll(1);
  });
  child.on('exit', (code) => {
    if (!stopping) {
      console.error(`[${name}] berhenti${code === 0 ? '' : ` dengan kode ${code ?? 'tidak diketahui'}`}`);
      stopAll(code || 1);
    }
  });
  return child;
});

function stopAll(exitCode = 0) {
  if (stopping) return;
  stopping = true;
  for (const child of children) {
    if (!child.killed) child.kill();
  }
  process.exitCode = exitCode;
}

process.on('SIGINT', () => stopAll());
process.on('SIGTERM', () => stopAll());

const path = require('path');
const { compileSubmission, envWithBinDir } = require('./compileHelper');

/**
 * Compiles untrusted Rust submissions in an isolated Docker container (or host fallback).
 */
async function compileRust(code) {
  const rustcPath = process.env.RUSTC_PATH || 'rustc';

  return compileSubmission({
    language: 'rust',
    filename: 'main.rs',
    code,
    dockerCompile: () => ({
      command: 'rustc',
      args: ['-O', '--edition=2021', '/work/main.rs', '-o', '/work/main'],
    }),
    hostCompile: ({ sourcePath, submissionDir }) => ({
      command: rustcPath,
      args: [
        '-O',
        '--edition=2021',
        sourcePath,
        '-o',
        path.join(submissionDir, process.platform === 'win32' ? 'main.exe' : 'main'),
      ],
      env: envWithBinDir(rustcPath),
    }),
    onSuccess: ({ isDocker, submissionDir }) => ({
      exePath: isDocker
        ? '/work/main'
        : path.join(submissionDir, process.platform === 'win32' ? 'main.exe' : 'main'),
    }),
  });
}

module.exports = compileRust;

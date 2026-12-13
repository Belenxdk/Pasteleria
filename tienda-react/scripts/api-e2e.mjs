import { spawn } from 'node:child_process'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const backend = fileURLToPath(new URL('../../pasteleria-api/', import.meta.url))
const java = process.env.JAVA_HOME
  ? join(process.env.JAVA_HOME, 'bin', process.platform === 'win32' ? 'java.exe' : 'java')
  : 'java'
const hijo = spawn(java, ['-jar', 'target/pasteleria-api-0.0.1-SNAPSHOT.jar'], {
  cwd: backend, stdio: 'inherit', env: process.env,
})
hijo.on('error', error => {
  console.error(error.message)
  process.exitCode = 1
})
hijo.on('exit', code => { process.exitCode = code ?? 1 })
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => hijo.kill())
}

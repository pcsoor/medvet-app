import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const testFile = path.join(__dirname, "src/app/(frontend)/styles/main.scss")
console.log("Watching:", testFile)

fs.watch(testFile, (eventType, filename) => {
  console.log(`File change detected: ${eventType} - ${filename}`)
})

console.log("File watcher started. Make a change to main.scss...")
setTimeout(() => {}, 60000)

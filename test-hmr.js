const { spawn } = require("child_process")
const fs = require("fs")
const path = require("path")

const testFile = path.join(__dirname, "src/app/(frontend)/styles/main.scss")
console.log("Watching:", testFile)

fs.watch(testFile, (eventType, filename) => {
  console.log(`File change detected: ${eventType} - ${filename}`)
})

console.log("File watcher started. Make a change to main.scss...")
setTimeout(() => {}, 60000)

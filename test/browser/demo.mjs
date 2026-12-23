import { fileURLToPath } from "node:url"
import { once } from "node:events"
import { makeServer } from "../../src/server.mjs"
import { teacherServer } from "./teacher.mjs"

// The original runtime if its folder is given, otherwise the modified copy in this repository.
const officialRuntime = process.env.OFFICIAL_RUNTIME || fileURLToPath(new URL("../../app/runtime", import.meta.url))
const app = makeServer()
await once(app.listen(0, "127.0.0.1"), "listening")
const directory = `http://127.0.0.1:${app.address().port}`
const { server } = teacherServer({ target: directory + "/zarbulmasal", officialRuntime })
await once(server.listen(0, "127.0.0.1"), "listening")
console.log(`Classroom caller at http://127.0.0.1:${server.address().port}\nZarbulmasal publisher at ${directory}`)

import { once } from "node:events"
import { makeServer } from "../../src/server.mjs"
import { teacherServer } from "./teacher.mjs"

const officialRuntime = process.env.OFFICIAL_RUNTIME
if (!officialRuntime) throw new Error("Set OFFICIAL_RUNTIME to the contest-start runtime folder as described in the README.")
const app = makeServer()
await once(app.listen(0, "127.0.0.1"), "listening")
const directory = `http://127.0.0.1:${app.address().port}`
const { server } = teacherServer({ target: directory + "/zarbulmasal", officialRuntime })
await once(server.listen(0, "127.0.0.1"), "listening")
console.log(`Classroom caller at http://127.0.0.1:${server.address().port}\nZarbulmasal publisher at ${directory}`)

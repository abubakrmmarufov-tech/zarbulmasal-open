// A template tag that escapes every value. Nested templates and lists of them stay as they are.
class Markup {
  constructor(text) { this.text = text }
  toString() { return this.text }
}
const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }
const escape = value => String(value).replace(/[&<>"']/gu, sign => entities[sign])
const render = value => value instanceof Markup ? value.text
  : Array.isArray(value) ? value.map(render).join("")
  : value === undefined || value === null || value === false ? "" : escape(value)

export const html = (parts, ...values) => new Markup(parts.reduce((text, part, i) => text + render(values[i - 1]) + part))

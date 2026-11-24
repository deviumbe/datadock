/**
 * Incremental SQL statement splitter. Fed file chunks, it emits complete
 * statements as their terminating `;` is seen — so we never hold the whole
 * (potentially multi-GB) script in memory. Respects quotes, line (`--`) and
 * block comments across chunk boundaries by carrying the last LOOKAHEAD chars
 * into the next chunk.
 *
 * In MySQL mode a backslash escapes the next char inside a string (dumps write
 * `\'` for a quote), backticks quote identifiers, and versioned comments
 * (`/*!40014 SET FOREIGN_KEY_CHECKS=0 *\/`) are kept: the server executes them.
 * `DELIMITER` lines (which dumps wrap around triggers) are a client command, so
 * they are applied here and never emitted.
 */
const LOOKAHEAD = 16
const DELIMITER_LINE = /^delimiter\s+(\S+)$/i
const MAX_DELIMITER_LINE = 64

export class SqlSplitter {
  private buf = ''
  private carry = ''
  private inSingle = false
  private inDouble = false
  private inBacktick = false
  private inLine = false
  private inBlock = false
  private skip = 0
  private delimiter = ';'
  private escaped = false

  constructor(private readonly mysql = false) {}

  private process(s: string, hasMore: boolean): string[] {
    const out: string[] = []
    const end = hasMore ? Math.max(0, s.length - LOOKAHEAD) : s.length
    for (let i = 0; i < end; i++) {
      const ch = s[i]
      const next = s[i + 1]
      if (this.skip > 0) {
        this.skip--
        continue
      }
      if (this.escaped) {
        this.escaped = false
        this.buf += ch
        continue
      }
      if (this.inLine) {
        if (ch === '\n') {
          this.inLine = false
          if (this.buf) this.buf += ch
        }
        continue
      }
      if (this.inBlock) {
        if (ch === '*' && next === '/') {
          this.inBlock = false
          this.skip = 1
        }
        continue
      }
      const quoted = this.inSingle || this.inDouble || this.inBacktick
      if (!quoted) {
        if (ch === '-' && next === '-' && !(this.mysql && /\S/.test(s[i + 2] ?? ' '))) {
          this.inLine = true
          continue
        }
        if (ch === '/' && next === '*' && !(this.mysql && s[i + 2] === '!')) {
          this.inBlock = true
          this.skip = 1
          continue
        }
      }
      if (this.mysql && ch === '\\' && (this.inSingle || this.inDouble)) {
        this.escaped = true
      } else if (ch === "'" && !this.inDouble && !this.inBacktick) {
        this.inSingle = !this.inSingle
      } else if (ch === '"' && !this.inSingle && !this.inBacktick) {
        this.inDouble = !this.inDouble
      } else if (this.mysql && ch === '`' && !this.inSingle && !this.inDouble) {
        this.inBacktick = !this.inBacktick
      }

      if (!quoted && ch === '\n' && this.applyDelimiterLine()) continue

      if (!quoted && s.startsWith(this.delimiter, i) && !this.onDelimiterLine()) {
        const t = this.buf.trim()
        if (t) out.push(t)
        this.buf = ''
        this.skip = this.delimiter.length - 1
      } else {
        this.buf += ch
      }
    }
    this.carry = hasMore ? s.slice(end) : ''
    return out
  }

  private onDelimiterLine(): boolean {
    return this.mysql && this.buf.length < MAX_DELIMITER_LINE && /^\s*delimiter\s/i.test(this.buf)
  }

  private applyDelimiterLine(): boolean {
    if (!this.onDelimiterLine()) return false
    const match = DELIMITER_LINE.exec(this.buf.trim())
    if (!match) return false
    this.delimiter = match[1]
    this.buf = ''
    return true
  }

  feed(chunk: string): string[] {
    return this.process(this.carry + chunk, true)
  }

  /** Flush the trailing buffer (a final statement without a `;`). */
  end(): string[] {
    const out = this.process(this.carry, false)
    this.applyDelimiterLine()
    const t = this.buf.trim()
    if (t) out.push(t)
    this.buf = ''
    return out
  }
}

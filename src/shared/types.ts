// Shared type definitions used by the main process, preload, and renderer.

export type DriverType =
  | 'postgres'
  | 'mysql'
  | 'sqlite'
  | 'mssql'
  | 'influxdb'
  | 'mongodb'
  | 'redis'
  | 'cockroachdb'
  | 'timescaledb'
  | 'redshift'
  | 'oracle'
  | 'duckdb'
  | 'clickhouse'
  | 'snowflake'
  | 'bigquery'

export const DRIVERS: { type: DriverType; label: string; defaultPort?: number }[] = [
  { type: 'postgres', label: 'PostgreSQL', defaultPort: 5432 },
  { type: 'mysql', label: 'MySQL / MariaDB', defaultPort: 3306 },
  { type: 'sqlite', label: 'SQLite' },
  { type: 'mssql', label: 'SQL Server', defaultPort: 1433 },
  { type: 'cockroachdb', label: 'CockroachDB', defaultPort: 26257 },
  { type: 'timescaledb', label: 'TimescaleDB', defaultPort: 5432 },
  { type: 'redshift', label: 'Amazon Redshift', defaultPort: 5439 },
  { type: 'oracle', label: 'Oracle Database', defaultPort: 1521 },
  { type: 'duckdb', label: 'DuckDB' },
  { type: 'clickhouse', label: 'ClickHouse', defaultPort: 8123 },
  { type: 'snowflake', label: 'Snowflake' },
  { type: 'bigquery', label: 'Google BigQuery' },
  { type: 'mongodb', label: 'MongoDB', defaultPort: 27017 },
  { type: 'redis', label: 'Redis', defaultPort: 6379 },
  { type: 'influxdb', label: 'InfluxDB' }
]

/**
 * PostgreSQL wire-compatible engines. They reuse the Postgres adapter verbatim
 * and share its SQL dialect (quoting, LIMIT/OFFSET, date formatting, EXPLAIN).
 */
export const PG_FAMILY: DriverType[] = ['postgres', 'cockroachdb', 'timescaledb', 'redshift']

/** Engines that speak SQL (vs. the document / key-value / time-series stores). */
export const SQL_DRIVERS: DriverType[] = [
  ...PG_FAMILY,
  'mysql',
  'sqlite',
  'mssql',
  'oracle',
  'duckdb',
  'clickhouse',
  'snowflake',
  'bigquery'
]

export function isSqlDriver(driver: string): boolean {
  return (SQL_DRIVERS as string[]).includes(driver)
}

/** The base SQL dialect a driver follows, for query generation. */
export type SqlDialect = 'postgres' | 'mysql' | 'sqlite' | 'mssql'

/** Normalize a driver to its base SQL dialect (pg-wire engines → postgres). */
export function sqlDialect(driver: string): SqlDialect {
  if ((PG_FAMILY as string[]).includes(driver)) return 'postgres'
  if (driver === 'mysql' || driver === 'sqlite' || driver === 'mssql') return driver
  return 'postgres'
}

/** Common column types offered in the "New table" dropdown, per engine. */
export const COLUMN_TYPES: Record<DriverType, string[]> = {
  postgres: [
    'integer', 'bigint', 'smallint', 'serial', 'bigserial', 'numeric', 'real',
    'double precision', 'boolean', 'text', 'varchar(255)', 'char(1)', 'date',
    'timestamp', 'timestamptz', 'time', 'uuid', 'json', 'jsonb', 'bytea'
  ],
  mysql: [
    'int', 'bigint', 'smallint', 'tinyint', 'decimal(10,2)', 'float', 'double',
    'boolean', 'varchar(255)', 'text', 'char(1)', 'date', 'datetime', 'timestamp',
    'time', 'json', 'blob'
  ],
  sqlite: ['INTEGER', 'TEXT', 'REAL', 'NUMERIC', 'BLOB'],
  // pg-wire engines reuse the PostgreSQL type list.
  cockroachdb: [
    'integer', 'bigint', 'smallint', 'serial', 'bigserial', 'numeric', 'real',
    'double precision', 'boolean', 'text', 'varchar(255)', 'char(1)', 'date',
    'timestamp', 'timestamptz', 'time', 'uuid', 'json', 'jsonb', 'bytea'
  ],
  timescaledb: [
    'integer', 'bigint', 'smallint', 'serial', 'bigserial', 'numeric', 'real',
    'double precision', 'boolean', 'text', 'varchar(255)', 'char(1)', 'date',
    'timestamp', 'timestamptz', 'time', 'uuid', 'json', 'jsonb', 'bytea'
  ],
  redshift: [
    'integer', 'bigint', 'smallint', 'numeric', 'real', 'double precision',
    'boolean', 'text', 'varchar(255)', 'char(1)', 'date', 'timestamp',
    'timestamptz', 'time', 'super'
  ],
  mongodb: [],
  redis: [],
  mssql: [
    'int', 'bigint', 'smallint', 'tinyint', 'decimal(18,2)', 'float', 'bit',
    'varchar(255)', 'nvarchar(255)', 'char(1)', 'text', 'date', 'datetime',
    'datetime2', 'time', 'uniqueidentifier', 'varbinary(max)'
  ],
  oracle: [
    'NUMBER', 'NUMBER(10)', 'NUMBER(10,2)', 'INTEGER', 'FLOAT', 'BINARY_FLOAT',
    'BINARY_DOUBLE', 'VARCHAR2(255)', 'NVARCHAR2(255)', 'CHAR(1)', 'CLOB', 'NCLOB',
    'DATE', 'TIMESTAMP', 'TIMESTAMP WITH TIME ZONE', 'RAW(16)', 'BLOB'
  ],
  duckdb: [
    'INTEGER', 'BIGINT', 'SMALLINT', 'HUGEINT', 'DOUBLE', 'REAL', 'DECIMAL(18,3)',
    'BOOLEAN', 'VARCHAR', 'TEXT', 'DATE', 'TIME', 'TIMESTAMP', 'TIMESTAMPTZ',
    'UUID', 'JSON', 'BLOB'
  ],
  clickhouse: [
    'UInt8', 'UInt32', 'UInt64', 'Int32', 'Int64', 'Float32', 'Float64',
    'Decimal(18,4)', 'String', 'FixedString(16)', 'Date', 'DateTime', 'DateTime64(3)',
    'UUID', 'Bool', 'Nullable(String)'
  ],
  snowflake: [
    'NUMBER', 'NUMBER(38,0)', 'FLOAT', 'VARCHAR', 'VARCHAR(255)', 'STRING', 'CHAR(1)',
    'BOOLEAN', 'DATE', 'TIME', 'TIMESTAMP_NTZ', 'TIMESTAMP_TZ', 'VARIANT', 'OBJECT',
    'ARRAY', 'BINARY'
  ],
  bigquery: [
    'STRING', 'INT64', 'FLOAT64', 'NUMERIC', 'BIGNUMERIC', 'BOOL', 'BYTES',
    'DATE', 'TIME', 'DATETIME', 'TIMESTAMP', 'GEOGRAPHY', 'JSON'
  ],
  influxdb: []
}

/**
 * A stored database connection. Secret fields (`password`, `token`) are only
 * ever held in plaintext transiently in the renderer form or the main-process
 * driver layer. At rest they are encrypted, and they are NEVER sent back to the
 * renderer — instead the booleans `hasPassword` / `hasToken` indicate presence.
 */
export interface ConnectionConfig {
  id: string
  name: string
  driver: DriverType
  color?: string
  /** Safe mode: block edits, inserts/deletes, DDL, imports and mutating SQL. */
  readOnly?: boolean
  /** Show a prominent red "PRODUCTION" banner for this connection. */
  production?: boolean
  /** Let MCP agents write to this production connection (blocked by default). */
  mcpProductionWrites?: boolean
  /** Hide this connection from the MCP server (no discovery or query access). */
  mcpExcluded?: boolean
  /** Server connection: the sidebar lists every database on the server and each
   * one opens as its own connection (see serverDatabaseId). */
  serverMode?: boolean
  /** Close the connection after this many idle minutes; it reopens on next use.
   * Unset means the default (see DEFAULT_SERVER_IDLE_MINUTES), 0 means never. */
  autoDisconnectMinutes?: number

  // Network drivers (postgres, mysql, mssql)
  host?: string
  port?: number
  database?: string
  user?: string
  password?: string
  hasPassword?: boolean
  ssl?: boolean

  // SQL Server — Microsoft Entra ID (Azure AD) login, as an alternative to the
  // user/password above. Interactive sign-in opens the system browser (MSAL),
  // so it supports MFA/conditional access on managed Azure SQL databases.
  mssqlAuthType?: MssqlAuthType
  /** Optional: pin interactive sign-in to a specific Entra tenant (GUID or domain). */
  entraTenantId?: string

  // SQLite / DuckDB (and BigQuery service-account key file)
  filePath?: string

  // Snowflake
  account?: string
  warehouse?: string
  role?: string
  schema?: string

  // BigQuery (auth via the service-account key file in `filePath`)
  projectId?: string

  // InfluxDB (v2)
  url?: string
  token?: string
  hasToken?: boolean
  org?: string
  bucket?: string

  // SSH tunnel — connect to the SSH host, then reach the DB (host/port above
  // are interpreted relative to the SSH server, e.g. localhost:5432).
  sshEnabled?: boolean
  /** Selected SSH tunnel profile (see SshProfile) — preferred over the inline
   * fields below, which remain only for backward compatibility. */
  sshProfileId?: string
  sshHost?: string
  sshPort?: number
  sshUser?: string
  sshAuthMethod?: SshAuthMethod
  sshKeyPath?: string
  sshPassphrase?: string
  hasSshPassphrase?: boolean
  sshPassword?: string
  hasSshPassword?: boolean
}

export type SshAuthMethod = 'key' | 'password' | 'agent'

export type MssqlAuthType = 'sql' | 'entra-interactive'

/** A reusable SSH tunnel definition, managed in Settings and selected per
 * connection. Secrets (passphrase/password) are never sent to the renderer —
 * only their presence as a boolean. */
export interface SshProfile {
  id: string
  name: string
  host: string
  port?: number
  user: string
  authMethod: SshAuthMethod
  keyPath?: string
  hasPassphrase?: boolean
  hasPassword?: boolean
}

/** Renderer -> main payload for creating/updating a profile. A blank secret on
 * an existing profile means "keep the stored one". */
export interface SshProfileInput {
  id?: string
  name: string
  host: string
  port?: number
  user: string
  authMethod: SshAuthMethod
  keyPath?: string
  passphrase?: string
  password?: string
}

export interface Environment {
  id: string
  name: string
  connections: ConnectionConfig[]
}

export interface Project {
  id: string
  name: string
  workspaceId: string
  environments: Environment[]
}

/** A workspace (a client of yours). Projects belong to exactly one workspace and the sidebar
 * only ever shows one workspace at a time, so similarly named projects of
 * different workspaces never mix. */
export interface Workspace {
  id: string
  name: string
  color?: string
}

/** Environment names created for a new project when the template is enabled. */
export const ENVIRONMENT_TEMPLATE = ['Local', 'Development', 'Staging', 'Production']

export interface NewProjectInput {
  name: string
  workspaceId: string
  /** Environments to create right away (see ENVIRONMENT_TEMPLATE). */
  environments?: string[]
}

export interface Catalog {
  workspaces: Workspace[]
  activeWorkspaceId?: string
  projects: Project[]
  /** Named replication topologies grouping connections by role (Phase 1: monitoring). */
  topologies?: Topology[]
}

// ---- replication topology ---------------------------------------------------

/** The role a node plays in a replication set, as assigned by the user. */
export type ReplicationRole = 'primary' | 'replica' | 'arbiter' | 'unknown'

/** One member of a topology: an existing connection plus its assigned role. */
export interface TopologyNode {
  connectionId: string
  role: ReplicationRole
}

/** A user-defined replication set: a named group of connections with roles. */
export interface Topology {
  id: string
  name: string
  nodes: TopologyNode[]
  /** Replica lag (seconds) at/above which a link is amber, then red. */
  lagWarnSeconds?: number
  lagCritSeconds?: number
}

/** Health rollup for a node, derived from its reported status + lag thresholds. */
export type NodeHealth = 'healthy' | 'lagging' | 'down' | 'unknown'

/** A downstream replica as seen from a primary's perspective. */
export interface ReplicaLink {
  /** How the primary identifies the replica (application_name / host / id). */
  name: string
  /** Engine-reported stream state (streaming / online / SYNC / ...). */
  state?: string
  lagSeconds?: number | null
  lagBytes?: number | null
}

/**
 * Live replication status for a single node, normalized across engines. This is
 * read-only observability — no failover/promotion is performed here.
 */
export interface ReplicationStatus {
  /** What the engine reports this node actually is (may differ from assigned role). */
  detectedRole: ReplicationRole
  isPrimary: boolean
  /** Replica-side apply lag in seconds (when this node is a replica). */
  lagSeconds?: number | null
  /** Replicas this node feeds (when it is a primary). */
  replicas?: ReplicaLink[]
  /** Raw WAL/GTID/optime position string, for display. */
  position?: string
  /** Extra human-readable detail lines for the node card. */
  detail?: string[]
  /**
   * Name of an external cluster manager detected on this node (e.g. "Amazon RDS",
   * "Amazon Aurora", "MongoDB Atlas", "repmgr"), or null/undefined if none/unknown.
   * Informational today; the future guard that refuses topology actions on
   * orchestrated clusters keys off this.
   */
  managedBy?: string | null
  /** Set when status couldn't be read (e.g. insufficient privilege / standalone). */
  error?: string
}

// ---- AI Investigation Suite -------------------------------------------------

/** Implemented investigation types (the suite grows by adding more). */
export type InvestigationType =
  | 'query'
  | 'health'
  | 'schema'
  | 'rootCause'
  | 'dataQuality'
  | 'relationships'
  | 'security'
  | 'dashboard'
  | 'workspace'

export type FindingSeverity = 'critical' | 'high' | 'medium' | 'low' | 'info'

/** One evidence-based finding produced by an investigation. */
export interface InvestigationFinding {
  severity: FindingSeverity
  title: string
  detail: string
  /** Affected table, for a deep-link to open it. */
  table?: string
  /** Runnable remediation SQL, for copy / send-to-editor. */
  sql?: string
  /** Free-form expected improvement / impact estimate. */
  estimatedImpact?: string
}

/** The structured result of an AI investigation (read-only, evidence-based). */
export interface InvestigationReport {
  summary: string
  /** 0–100 overall score (health check only). */
  score?: number
  /** One-word rating that accompanies the score (e.g. "Excellent"). */
  rating?: string
  findings: InvestigationFinding[]
}

export interface ColumnMeta {
  name: string
  type?: string
}

/** One recorded change to a single row, for the time-travel history. */
export interface RowVersion {
  id: string
  connectionId: string
  table: string
  /** Stable key identifying the row (primary-key values). */
  pkKey: string
  pk: Record<string, unknown>
  op: 'update' | 'delete' | 'insert'
  /** Column values before the change (null for inserts). */
  before: Record<string, unknown> | null
  /** Column values after the change (null for deletes). */
  after: Record<string, unknown> | null
  at: string // ISO timestamp
}

/** A row-version event submitted by the editor (server fills id/at/pkKey). */
export type RowVersionInput = Pick<
  RowVersion,
  'table' | 'pk' | 'op' | 'before' | 'after'
>

/** A stored execution-plan baseline for one query, to detect cost regressions. */
export interface PlanBaseline {
  /** The query the baseline was captured for (normalized). */
  sql: string
  /** Top-node estimated total cost when the baseline was captured. */
  cost: number
  /** Estimated row count at the top node, if known. */
  rows?: number
  savedAt: string // ISO timestamp
}

/** A normalized node in a query execution plan (for Visual EXPLAIN). */
export interface PlanNode {
  label: string
  detail?: string
  rows?: number
  cost?: number
  children: PlanNode[]
}

export interface QueryResult {
  columns: ColumnMeta[]
  rows: unknown[][]
  rowCount: number
  durationMs: number
  command?: string
  affectedRows?: number
}

export interface TableInfo {
  schema?: string
  name: string
  type: 'table' | 'view'
}

/** Row count + on-disk size for one table (Table Size analyzer). */
export interface TableSizeInfo {
  schema?: string
  name: string
  rows: number | null
  bytes: number | null
}

/** A point-in-time storage measurement for a connection (growth tracking). */
export interface SizeSnapshot {
  id: string
  connectionId: string
  at: string // ISO timestamp
  totalBytes: number
  tableCount: number
}

/** Live connection-pool diagnostics (best-effort; not all drivers report all). */
export interface PoolStats {
  /** Configured maximum pool size, if known. */
  max?: number
  /** Total connections currently in the pool (idle + in-use). */
  total?: number
  /** Connections currently idle/available. */
  idle?: number
  /** Connections currently checked out / in use. */
  active?: number
  /** Requests waiting for a free connection. */
  waiting?: number
}

// ---- Redis ------------------------------------------------------------------

export type RedisKeyType = 'string' | 'list' | 'set' | 'zset' | 'hash' | 'stream' | 'none'

/** Full value of a single Redis key, shaped per type, for the value viewer. */
export interface RedisKeyValue {
  key: string
  type: RedisKeyType
  /** Seconds to live, -1 = no expiry, -2 = missing. */
  ttl: number
  /** Best-effort serialized memory footprint in bytes. */
  bytes: number | null
  /** Number of elements (list/set/zset/hash/stream) or string length. */
  length: number | null
  /** Whether the value was truncated to a preview-sized slice. */
  truncated: boolean
  /**
   * string      -> string
   * list/set    -> string[]
   * zset        -> { member, score }[]
   * hash        -> { field, value }[]
   * stream      -> { id, fields }[]
   */
  value: unknown
}

/** Server-wide Redis stats parsed from INFO (for the queue dashboard header). */
export interface RedisServerStats {
  version: string
  uptimeSec: number
  usedMemoryBytes: number
  maxMemoryBytes: number
  connectedClients: number
  opsPerSec: number
  totalCommands: number
  keyspaceHits: number
  keyspaceMisses: number
  totalKeys: number
}

/** Which queue framework a discovered queue was recognized as. */
export type QueueFramework =
  | 'laravel'
  | 'horizon'
  | 'bullmq'
  | 'bull'
  | 'rq'
  | 'celery'
  | 'sidekiq'
  | 'generic'

/** One discovered queue with its per-state job counts. */
export interface QueueOverview {
  name: string
  framework: QueueFramework
  /** Jobs waiting to be processed. */
  pending: number
  /** Jobs scheduled for the future. */
  delayed: number
  /** Jobs currently reserved / in-flight. */
  reserved: number
  /** Jobs that have permanently failed. */
  failed: number
  /** Completed jobs, when the framework tracks them. */
  completed?: number
  /** The underlying Redis keys backing this queue (for drill-down). */
  keys: string[]
}

export type QueueJobState = 'pending' | 'delayed' | 'reserved' | 'failed' | 'completed'
export type QueueAction = 'retry' | 'delete' | 'purge'

/** A single parsed job within a queue. */
export interface QueueJob {
  /** Stable id when the framework assigns one. */
  id?: string
  state: QueueJobState
  framework: QueueFramework
  /** Job/class/handler name when parseable from the payload. */
  name?: string
  attempts?: number
  queue?: string
  /** ISO timestamp the job became available / failed, when known. */
  at?: string
  /** Parsed payload (best-effort JSON), else null. */
  payload: unknown
  /** Raw stored entry, for the raw view. */
  raw: string
  /** The exact value stored in the queue (raw for inline, id for hash-backed) —
   *  used as the identifier when removing the job. */
  member: string
  /** Failure message/exception, for failed jobs. */
  exception?: string
}

export interface SortSpec {
  column: string
  dir: 'asc' | 'desc'
}

export type FilterOp =
  | '='
  | '!='
  | '<'
  | '<='
  | '>'
  | '>='
  | 'contains'
  | 'not contains'
  | 'starts'
  | 'ends'
  | 'like'
  | 'not like'
  | 'in'
  | 'not in'
  | 'between'
  | 'is null'
  | 'not null'

export interface FilterSpec {
  column: string
  op: FilterOp
  value?: string
  /** Second operand — only used by `between` (upper bound). */
  value2?: string
  /** Kept in the filter bar but not applied to the query (toggled off). */
  disabled?: boolean
}

export interface TableQueryOptions {
  limit: number
  offset: number
  sort?: SortSpec
  filters?: FilterSpec[]
}

/** A single pending row update: original PK values + changed columns. */
export interface RowEdit {
  pk: Record<string, unknown>
  changes: Record<string, unknown>
}

/** A batch of pending changes committed together in one transaction. */
export interface RowChangeSet {
  updates: RowEdit[]
  inserts: Record<string, unknown>[]
  deletes: Record<string, unknown>[] // primary-key values per row
}

// ---- table structure --------------------------------------------------------

export interface ColumnDef {
  name: string
  type: string
  nullable: boolean
  default: string | null
  isPrimaryKey: boolean
}

export interface ForeignKeyDef {
  name: string
  column: string
  refTable: string
  refColumn: string
}

export interface IndexDef {
  name: string
  columns: string[]
  unique: boolean
}

export interface TableStructure {
  columns: ColumnDef[]
  foreignKeys: ForeignKeyDef[]
  indexes: IndexDef[]
}

// ---- ER diagram -------------------------------------------------------------

export interface ErColumn {
  name: string
  isPrimaryKey: boolean
  isForeignKey: boolean
}
export interface ErTable {
  name: string
  columns: ErColumn[]
}
export interface ErRelation {
  fromTable: string
  fromColumn: string
  toTable: string
  toColumn: string
}
export interface ErModel {
  tables: ErTable[]
  relations: ErRelation[]
}

// ---- schema snapshot (for schema diff) --------------------------------------

export interface SchemaColumn {
  name: string
  type: string
  nullable: boolean
  isPrimaryKey: boolean
}
export interface SchemaTable {
  name: string
  columns: SchemaColumn[]
}
export type SchemaSnapshot = SchemaTable[]

export type AlterOp =
  | { kind: 'addColumn'; name: string; type: string; nullable: boolean; default?: string }
  | { kind: 'dropColumn'; name: string }
  | { kind: 'renameColumn'; from: string; to: string }
  | { kind: 'changeType'; name: string; type: string }
  | { kind: 'setNullable'; name: string; nullable: boolean }
  | {
      kind: 'addForeignKey'
      name?: string
      column: string
      refTable: string
      refColumn: string
      onDelete?: string
    }
  | { kind: 'dropForeignKey'; name: string }
  | { kind: 'addIndex'; name?: string; columns: string[]; unique: boolean }
  | { kind: 'dropIndex'; name: string }

export interface NewColumn {
  name: string
  type: string
  nullable: boolean
  primaryKey: boolean
  default?: string
}

export interface CreateTableSpec {
  name: string
  schema?: string
  columns: NewColumn[]
}

export interface DropTableOptions {
  ignoreForeignKeys?: boolean
  cascade?: boolean
}

/** A user-defined database object, as listed for "Drop all objects". */
export type DbObjectKind =
  | 'table'
  | 'view'
  | 'materialized view'
  | 'sequence'
  | 'function'
  | 'procedure'
  | 'event'
  | 'type'
  | 'domain'

export interface DbObject {
  kind: DbObjectKind
  schema?: string
  name: string
  /** Argument list for overloadable routines (Postgres), needed to drop them. */
  args?: string
}

export interface DbObjectInventory {
  database: string
  objects: DbObject[]
}

/** Engines whose catalogs we know well enough to drop everything safely. */
export function supportsDropAllObjects(driver: string): boolean {
  return driver === 'mysql' || driver === 'postgres' || driver === 'timescaledb'
}

export interface TruncateOptions {
  /** Skip foreign-key checks (engine-specific: FK toggle, or CASCADE on Postgres). */
  ignoreForeignKeys?: boolean
  /** Reset auto-increment / identity counters back to their seed. */
  restartIdentity?: boolean
}

/**
 * Liveness of a connection, owned by the main process and pushed to the
 * renderer. `error` = never established (bad creds/host) — needs a fix.
 * `unhealthy` = was connected, then dropped — auto-heal pending (or, for a
 * production connection, awaiting a deliberate reconnect). `reconnecting` =
 * actively re-establishing.
 */
export type ConnectionState =
  | 'disconnected'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'unhealthy'
  | 'error'
  /** Closed after sitting unused; the next operation reconnects transparently. */
  | 'idle'

/** Whether a connection can serve operations now (an idle one reconnects on use). */
export function isConnectionOpen(state: ConnectionState | undefined): boolean {
  return state === 'connected' || state === 'idle'
}

/** Pushed on every connection-state transition (main -> renderer). */
export interface ConnStatePayload {
  id: string
  state: ConnectionState
  /** Last error message, when state is `unhealthy` or `error`. */
  error?: string
  /** Epoch ms of the last successful operation/ping, when known. */
  verifiedAt?: number
}

/** Server-level features a driver supports beyond querying tables. */
export interface DriverCapabilities {
  databases: boolean
  users: boolean
  processes: boolean
}

export const DRIVER_CAPS: Record<DriverType, DriverCapabilities> = {
  postgres: { databases: true, users: true, processes: true },
  mysql: { databases: true, users: true, processes: true },
  mssql: { databases: true, users: true, processes: true },
  // CockroachDB & TimescaleDB expose the same pg catalogs/roles/activity views.
  cockroachdb: { databases: true, users: true, processes: true },
  timescaledb: { databases: true, users: true, processes: true },
  // Redshift lacks pg_stat_activity / pg_roles — keep it to databases only.
  redshift: { databases: true, users: false, processes: false },
  // Oracle: schemas aren't MySQL-style databases; v$session needs catalog privs,
  // so keep it to user listing (ALL_USERS is always readable).
  oracle: { databases: false, users: true, processes: false },
  duckdb: { databases: false, users: false, processes: false },
  clickhouse: { databases: true, users: false, processes: false },
  snowflake: { databases: true, users: false, processes: false },
  bigquery: { databases: false, users: false, processes: false },
  sqlite: { databases: false, users: false, processes: false },
  mongodb: { databases: false, users: false, processes: false },
  // Redis has no users/createDatabase, but CLIENT LIST/KILL maps onto Processes.
  redis: { databases: false, users: false, processes: true },
  influxdb: { databases: false, users: false, processes: false }
}

// ---- server connections -----------------------------------------------------

/** Drivers that can be added as a whole server instead of a single database. */
export function supportsServerMode(driver: string): boolean {
  return !!DRIVER_CAPS[driver as DriverType]?.databases
}

/** Server drivers whose adapter can create databases (Snowflake only lists them). */
export function supportsCreateDatabase(driver: string): boolean {
  return supportsServerMode(driver) && driver !== 'snowflake'
}

const SERVER_DB_SEP = '::'

/**
 * A database on a server connection is not stored in the catalog; it is
 * addressed by a derived id and resolved from its server's config on demand,
 * so tabs, history and notes key off it like any other connection.
 */
export function serverDatabaseId(serverId: string, database: string): string {
  return `${serverId}${SERVER_DB_SEP}${database}`
}

export function parseServerDatabaseId(
  id: string
): { serverId: string; database: string } | undefined {
  const at = id.indexOf(SERVER_DB_SEP)
  if (at < 0) return undefined
  return { serverId: id.slice(0, at), database: id.slice(at + SERVER_DB_SEP.length) }
}

/** The connection a server database runs as: the server's config pointed at one database. */
export function serverDatabaseConfig(server: ConnectionConfig, database: string): ConnectionConfig {
  return { ...server, id: serverDatabaseId(server.id, database), name: database, database, serverMode: false }
}

/** Server databases add up quickly, so unlike plain connections they close when idle by default. */
export const DEFAULT_SERVER_IDLE_MINUTES = 5

/** Idle limit in minutes for a connection, or 0 when it never auto-disconnects. */
export function autoDisconnectMinutes(config: ConnectionConfig): number {
  const fallback = config.serverMode || parseServerDatabaseId(config.id) ? DEFAULT_SERVER_IDLE_MINUTES : 0
  return Math.max(0, config.autoDisconnectMinutes ?? fallback)
}

/** Built-in catalogs hidden from a server's database list. */
export const SYSTEM_DATABASES: Partial<Record<DriverType, string[]>> = {
  mysql: ['information_schema', 'mysql', 'performance_schema', 'sys'],
  mssql: ['master', 'model', 'msdb', 'tempdb'],
  clickhouse: ['system', 'information_schema', 'INFORMATION_SCHEMA'],
  snowflake: ['SNOWFLAKE', 'SNOWFLAKE_SAMPLE_DATA']
}

// ---- import / export --------------------------------------------------------

export type ExportFormat = 'csv' | 'json' | 'xlsx' | 'sql'
export type DumpFormat = 'sql' | 'sql-zip'
export type TableDumpMode = 'structure' | 'data' | 'both' | 'skip'

export interface TableDumpSpec {
  schema?: string
  name: string
  mode: TableDumpMode
}

/** Copy a database onto another connection. `replace` drops target tables
    first (clean restore); `merge` runs the dump as-is over the existing schema. */
export type TransferMode = 'replace' | 'merge'

export interface TransferResult {
  tableCount: number
  statements: number
  errors: string[]
}

/** Live progress for a long export/transfer, broadcast main → renderer. */
export interface IoProgress {
  opId: string
  phase: 'prepare' | 'dump' | 'import'
  /** Current table name (dump) or a short status (import). */
  label: string
  /** Units completed: tables dumped, or statements imported. */
  current: number
  /** Total units, or 0 when unknown (renders an indeterminate bar). */
  total: number
  /** Rows written for the current table, when dumping data. */
  rows?: number
  /** Cumulative rows dumped across all tables (for an accurate overall bar). */
  doneRows?: number
  /** Total rows to dump, counted up front; 0/undefined when unknown. */
  totalRows?: number
  /** Estimated milliseconds remaining for the dump phase. */
  etaMs?: number
}

/** A saved restore point — a full structure+data SQL dump of a connection. */
export interface Snapshot {
  id: string
  connectionId: string
  label: string
  createdAt: string
  /** Absolute path of the dump file (kept in userData; not shown to the user). */
  file: string
  sizeBytes: number
  tableCount: number
}

export interface RestoreResult {
  statements: number
  errors: string[]
}

/** A result set handed from the renderer to the export writer. */
export interface ExportPayload {
  columns: ColumnMeta[]
  rows: unknown[][]
  tableName?: string
}

export interface FileResult {
  canceled: boolean
  path?: string
}

/** Options for cloning a connection's schema into a local SQLite file. */
export interface CloneOptions {
  /** Table names to clone (empty = all base tables). */
  tables: string[]
  /** Copy row data too (vs. structure only). */
  includeData: boolean
}

/** Outcome of a clone-to-SQLite run. */
export interface CloneResult {
  canceled: boolean
  path?: string
  tableCount?: number
  rowCount?: number
  /** Non-fatal per-table problems (e.g. a table that failed to copy). */
  errors?: string[]
}

export interface ImportResult {
  statements?: number
  rowsInserted?: number
  errors: string[]
}

export interface HistoryEntry {
  id: string
  connectionId: string
  sql: string
  ranAt: string // ISO timestamp
  durationMs?: number
  rowCount?: number
  error?: string
}

export interface Snippet {
  id: string
  name: string
  sql: string
  description?: string
  createdAt: string
  updatedAt: string
}

/** A query bookmark scoped to one connection (local, schema-specific queries). */
export interface Bookmark {
  id: string
  connectionId: string
  name: string
  sql: string
  createdAt: string
}

// ---- settings / AI providers ------------------------------------------------

export type AiProvider = 'anthropic' | 'claude-code' | 'google' | 'mistral' | 'xai' | 'ollama'

/** Provider config as exposed to the renderer — never includes the raw key. */
export interface ProviderInfo {
  provider: AiProvider
  label: string
  /** False for local providers like Ollama that need no API key. */
  needsKey: boolean
  hasKey: boolean
  model: string
  defaultModel: string
  /** Server URL for Ollama; CLI binary path for Claude Code (blank = auto-detect). */
  baseUrl?: string
}

export type Density = 'comfortable' | 'compact'

export type ThemeMode = 'dark' | 'light' | 'system'
export type IconWeight = 'light' | 'regular' | 'bold'
/** 'comfortable' = rounded, roomy rows; 'explorer' = dense flat tree with indent guides. */
export type SidebarLayout = 'comfortable' | 'explorer'

/** The seven base colours a theme is built from; every other token is derived. */
export interface ThemeColors {
  /** App canvas. */
  bg: string
  /** Panels, inputs and cards. */
  surface: string
  text: string
  accent: string
  danger: string
  warn: string
  ok: string
}

export interface ThemeSettings {
  mode: ThemeMode
  /** Preset id used while in dark mode ('custom' = `customDark`). */
  darkPreset: string
  /** Preset id used while in light mode ('custom' = `customLight`). */
  lightPreset: string
  customDark?: ThemeColors
  customLight?: ThemeColors
  uiFont: string
  codeFont: string
  iconSet: string
  iconWeight: IconWeight
  sidebarLayout: SidebarLayout
}

export interface AppearanceSettings {
  /** UI zoom factor (1 = 100%). */
  fontScale: number
  density: Density
  pageSize: number
  theme: ThemeSettings
}

export interface AppSettings {
  ai: {
    activeProvider: AiProvider
    providers: ProviderInfo[]
  }
  appearance: AppearanceSettings
  sshProfiles: SshProfile[]
}

/**
 * Local MCP server config. Lets an external AI agent (e.g. Claude Code) discover
 * and query the user's databases over a localhost-only HTTP endpoint. Off by
 * default; `enabled` is the master kill-switch that fully starts/stops the server.
 */
export interface McpSettings {
  /** Master switch — when false the server is fully stopped (port closed). */
  enabled: boolean
  /** Loopback TCP port the Streamable-HTTP endpoint listens on. */
  port: number
  /** Bearer token required by every request (the user's own local secret). */
  token: string
  /** Opt-in: allow write/DDL statements (still blocked on read-only/production connections). */
  allowWrites: boolean
}

/** MCP persisted settings plus live runtime status, for the settings UI. */
export interface McpInfo extends McpSettings {
  /** True while the HTTP server is actively listening. */
  running: boolean
  /** Last start error, if the server failed to bind. */
  error?: string
}

/** A single message in a data-chat conversation. */
export interface ChatStep {
  sql: string
  rowCount?: number
  error?: string
}
export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  /** Read-only queries the assistant ran to answer (assistant messages only). */
  steps?: ChatStep[]
}

/** Standard envelope returned by every IPC handler. */
export type IpcResult<T> = { ok: true; data: T } | { ok: false; error: string }

// ---- Analytics module ------------------------------------------------------

/** Where a dataset's rows come from. */
export type DatasetSource =
  | { kind: 'table'; table: string }
  | { kind: 'view'; table: string }
  | { kind: 'sql'; sql: string }

/** A reusable, named query source for charts/metrics. */
export interface AnalyticsDataset {
  id: string
  connectionId: string
  name: string
  source: DatasetSource
  createdAt: string
  updatedAt: string
}

export type ChartType =
  | 'bar'
  | 'hbar'
  | 'line'
  | 'area'
  | 'pie'
  | 'donut'
  | 'kpi'
  | 'table'
  | 'pivot'
export type Aggregation = 'count' | 'sum' | 'avg' | 'min' | 'max'
/** Time bucketing applied to a temporal X dimension. */
export type TimeBucket = 'none' | 'day' | 'week' | 'month' | 'quarter' | 'year'

/** How dataset columns map onto a chart's axes/measures. */
export interface ChartEncoding {
  /** Dimension column for the X axis / category (omit for a single-value KPI). */
  x?: string
  bucket?: TimeBucket
  /** Aggregation applied to the measure. */
  yAgg: Aggregation
  /** Measure column. Omitted when yAgg is 'count'. */
  yColumn?: string
  /** Optional column to split into multiple series. */
  series?: string
  filters?: FilterSpec[]
  limit?: number
  /**
   * When set, the measure (yAgg/yColumn + extra filters) is taken from a saved
   * metric of this id — so updating the metric updates every chart using it.
   */
  metricId?: string
}

/** Display formatting for a metric / KPI value. */
export interface MetricFormat {
  style?: 'plain' | 'currency' | 'percent'
  /** Fraction digits (default 0 for plain/currency, 1 for percent). */
  decimals?: number
  /** Prefix/suffix wrapped around the formatted number (e.g. "$", " ms"). */
  prefix?: string
  suffix?: string
}

/**
 * A reusable, named measure (e.g. "Total Revenue" = SUM(amount) on a dataset).
 * Charts and KPI cards can bind to a metric so its definition is shared and a
 * single edit updates everywhere it is used.
 */
export interface AnalyticsMetric {
  id: string
  connectionId: string
  name: string
  datasetId: string
  agg: Aggregation
  /** Measure column. Omitted when agg is 'count'. */
  column?: string
  filters?: FilterSpec[]
  format?: MetricFormat
  /** Optional emoji shown when the metric is rendered as a card. */
  icon?: string
  createdAt: string
  updatedAt: string
}

export interface AnalyticsChart {
  id: string
  connectionId: string
  datasetId: string
  name: string
  type: ChartType
  encoding: ChartEncoding
  /** Optional emoji shown on KPI cards (e.g. "💰"). */
  icon?: string
  createdAt: string
  updatedAt: string
}

/** One chart placed on a dashboard grid (12-column units). */
export interface AnalyticsDashboardWidget {
  chartId: string
  x: number
  y: number
  w: number
  h: number
}

/** A dashboard-level filter the viewer can adjust; applied to every widget. */
export type DashboardFilterType = 'text' | 'select' | 'daterange'
export interface DashboardFilter {
  id: string
  label: string
  /** Dataset column this filter targets (applied only to widgets that have it). */
  column: string
  type: DashboardFilterType
  /** Current value for text/select filters. */
  value?: string
  /** Current range for daterange filters (ISO date strings). */
  from?: string
  to?: string
}

export interface AnalyticsDashboard {
  id: string
  connectionId: string
  name: string
  widgets: AnalyticsDashboardWidget[]
  /** Interactive filters shown above the grid (applied to all widgets). */
  filters?: DashboardFilter[]
  /** Auto-refresh interval in seconds (0/undefined = off) for realtime boards. */
  refreshSec?: number
  createdAt: string
  updatedAt: string
}

// ---- AI-generated analytics plan -------------------------------------------
// The AI returns an ordered list of operations. New objects are introduced with
// a local `key` (so later ops can reference them); existing objects are targeted
// by their real `id`. This lets the AI create, edit, fix or delete in place.

export interface AnalyticsOpWidget {
  /** An existing chart by id, or a chart created earlier in this plan by key. */
  chartId?: string
  chartKey?: string
  x?: number
  y?: number
  w?: number
  h?: number
}

export type AnalyticsOp =
  | { op: 'createDataset'; key: string; name: string; source: DatasetSource }
  | { op: 'updateDataset'; id: string; name?: string; source?: DatasetSource }
  | { op: 'deleteDataset'; id: string }
  | {
      op: 'createMetric'
      key?: string
      name: string
      datasetId?: string
      datasetKey?: string
      agg: Aggregation
      column?: string
      filters?: FilterSpec[]
      format?: MetricFormat
      icon?: string
    }
  | {
      op: 'updateMetric'
      id: string
      name?: string
      datasetId?: string
      datasetKey?: string
      agg?: Aggregation
      column?: string
      filters?: FilterSpec[]
      format?: MetricFormat
      icon?: string
    }
  | { op: 'deleteMetric'; id: string }
  | {
      op: 'createChart'
      key?: string
      name: string
      datasetId?: string
      datasetKey?: string
      type: ChartType
      encoding: ChartEncoding
      icon?: string
    }
  | {
      op: 'updateChart'
      id: string
      name?: string
      datasetId?: string
      datasetKey?: string
      type?: ChartType
      encoding?: ChartEncoding
      icon?: string
    }
  | { op: 'deleteChart'; id: string }
  | { op: 'createDashboard'; key?: string; name: string; widgets: AnalyticsOpWidget[] }
  | { op: 'updateDashboard'; id: string; name?: string; widgets?: AnalyticsOpWidget[] }
  | { op: 'deleteDashboard'; id: string }

export interface AnalyticsPlan {
  ops: AnalyticsOp[]
  /** Short natural-language summary of what was built/changed and any assumptions. */
  notes?: string
}

/** A report run on a schedule, exported headlessly to a local folder. */
export type ReportFormat = 'xlsx'
export interface ScheduledReport {
  id: string
  connectionId: string
  name: string
  /** Dashboard whose widgets are exported (one worksheet per chart). */
  dashboardId: string
  format: ReportFormat
  /** Destination folder for generated files. */
  folder: string
  /** Run cadence in minutes (60 = hourly, 1440 = daily, 10080 = weekly). */
  everyMinutes: number
  enabled: boolean
  /** ISO timestamps tracked by the scheduler. */
  lastRunAt?: string
  nextRunAt?: string
  /** Outcome of the last run ("OK" or an error message). */
  lastStatus?: string
  createdAt: string
  updatedAt: string
}

/** Snapshot of the connection's analytics objects, sent to the AI for context. */
export interface AnalyticsState {
  datasets: { id: string; name: string; source: DatasetSource }[]
  metrics: {
    id: string
    name: string
    datasetId: string
    agg: Aggregation
    column?: string
    icon?: string
  }[]
  charts: {
    id: string
    name: string
    type: ChartType
    icon?: string
    datasetId: string
    encoding: ChartEncoding
  }[]
  dashboards: {
    id: string
    name: string
    widgets: AnalyticsDashboardWidget[]
    filters?: DashboardFilter[]
    refreshSec?: number
  }[]
}

// ---- encrypted vault ----------------------------------------------------------

/** What the renderer needs to know about the vault: lock screen, settings section. */
export interface VaultStatus {
  /** A vault file has been chosen on this machine (vault mode). */
  configured: boolean
  unlocked: boolean
  path?: string
  fileExists: boolean
  /** macOS with a Touch ID sensor that can prompt right now. */
  touchIdAvailable: boolean
  /** The user opted in and a key is stored in this Mac's keychain. */
  touchIdEnabled: boolean
  /** Idle minutes before the vault relocks; 0 disables idle locking. */
  autoLockMinutes: number
  revision?: number
  updatedAt?: string
}

export interface VaultConfigInput {
  touchId?: boolean
  autoLockMinutes?: number
}

// ---- DataGrip import --------------------------------------------------------

export type DataGripItemStatus = 'new' | 'duplicate'

/** One DataGrip data source as it would land in DataDock. */
export interface DataGripPlannedConnection {
  /** DataGrip data-source uuid; the id the renderer selects with. */
  sourceId: string
  name: string
  driver: DriverType
  host?: string
  port?: number
  database?: string
  user?: string
  filePath?: string
  production?: boolean
  /** Display name of the SSH profile the connection will use, if any. */
  sshProfile?: string
  status: DataGripItemStatus
  /** For a duplicate: the connection it duplicates, as "Project / Env / name". */
  duplicateOf?: string
  warnings: string[]
}

export interface DataGripPlannedEnvironment {
  name: string
  exists: boolean
  connections: DataGripPlannedConnection[]
}

export interface DataGripPlannedProject {
  name: string
  exists: boolean
  environments: DataGripPlannedEnvironment[]
}

export interface DataGripSshProfilePlan {
  name: string
  host: string
  user: string
  exists: boolean
}

export interface DataGripPreview {
  folder: string
  /** The DataGrip project's folder name. */
  projectName: string
  workspaceId: string
  projects: DataGripPlannedProject[]
  /** Data sources that cannot be imported, with the reason. */
  skipped: { name: string; reason: string }[]
  sshProfiles: DataGripSshProfilePlan[]
  notes: string[]
  counts: { sources: number; new: number; duplicates: number; skipped: number }
}

export interface DataGripImportResult {
  catalog: Catalog
  imported: number
  sshProfilesCreated: number
}

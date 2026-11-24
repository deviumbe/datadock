import type { ConnectionConfig, Project } from '@shared/types'
import { isSqlDriver, parseServerDatabaseId, serverDatabaseConfig, sqlDialect } from '@shared/types'

/** A connection together with where it lives in the project tree. */
export interface PlacedConnection {
  conn: ConnectionConfig
  projectId: string
  project: string
  environment: string
  /** Set when the connection is one database on a server connection. */
  server?: string
}

/** A server connection whose databases haven't been listed yet. */
export interface UnlistedServer extends PlacedConnection {
  serverId: string
}

export interface TargetGroup {
  projectId: string
  project: string
  sameProject: boolean
  targets: PlacedConnection[]
  servers: UnlistedServer[]
}

function placedConnections(projects: Project[]): PlacedConnection[] {
  return projects.flatMap((p) =>
    p.environments.flatMap((e) =>
      e.connections.map((conn) => ({ conn, projectId: p.id, project: p.name, environment: e.name }))
    )
  )
}

export function placeConnection(projects: Project[], id: string): PlacedConnection | undefined {
  const all = placedConnections(projects)
  const onServer = parseServerDatabaseId(id)
  if (!onServer) return all.find((p) => p.conn.id === id)
  const host = all.find((p) => p.conn.id === onServer.serverId)
  return host && onServerDatabase(host, onServer.database)
}

function onServerDatabase(host: PlacedConnection, database: string): PlacedConnection {
  return { ...host, conn: serverDatabaseConfig(host.conn, database), server: host.conn.name }
}

/** Everything `sourceId` can be cloned into, the source's own project first. */
export function cloneTargetGroups(
  projects: Project[],
  sourceId: string,
  serverDatabases: Record<string, string[]>
): TargetGroup[] {
  const source = placeConnection(projects, sourceId)
  if (!source || !isSqlDriver(source.conn.driver)) return []
  const dialect = sqlDialect(source.conn.driver)

  const groups = new Map<string, TargetGroup>()
  for (const placed of placedConnections(projects)) {
    const { conn, projectId, project } = placed
    if (!isSqlDriver(conn.driver) || sqlDialect(conn.driver) !== dialect) continue

    const group = groups.get(projectId) ?? {
      projectId,
      project,
      sameProject: projectId === source.projectId,
      targets: [],
      servers: []
    }
    groups.set(projectId, group)

    if (!conn.serverMode) group.targets.push(placed)
    else if (serverDatabases[conn.id])
      group.targets.push(...serverDatabases[conn.id].map((db) => onServerDatabase(placed, db)))
    else group.servers.push({ ...placed, serverId: conn.id })
  }

  const productionLast = (a: PlacedConnection, b: PlacedConnection): number =>
    Number(!!a.conn.production) - Number(!!b.conn.production)

  return [...groups.values()]
    .map((g) => ({ ...g, targets: g.targets.filter((t) => t.conn.id !== sourceId).sort(productionLast) }))
    .filter((g) => g.targets.length || g.servers.length)
    .sort((a, b) => Number(b.sameProject) - Number(a.sameProject) || a.project.localeCompare(b.project))
}

function matches(p: PlacedConnection, terms: string[], environment: string | null): boolean {
  if (environment && p.environment.toLowerCase() !== environment.toLowerCase()) return false
  const text = [p.conn.name, p.project, p.environment, p.server, p.conn.host, p.conn.database]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
  return terms.every((t) => text.includes(t))
}

export function filterTargetGroups(
  groups: TargetGroup[],
  query: string,
  environment: string | null
): TargetGroup[] {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean)
  return groups
    .map((g) => ({
      ...g,
      targets: g.targets.filter((t) => matches(t, terms, environment)),
      servers: g.servers.filter((s) => matches(s, terms, environment))
    }))
    .filter((g) => g.targets.length || g.servers.length)
}

/** Distinct environment names across all targets, in tree order. */
export function targetEnvironments(groups: TargetGroup[]): string[] {
  const seen = new Map<string, string>()
  for (const g of groups)
    for (const t of [...g.targets, ...g.servers]) {
      const key = t.environment.toLowerCase()
      if (!seen.has(key)) seen.set(key, t.environment)
    }
  return [...seen.values()]
}

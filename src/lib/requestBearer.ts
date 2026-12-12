import type { Request } from 'express'
import type { ChildCommand } from './childCommand.js'
import type { ServerSource } from './serverSource.js'

export const bearerEnv = process.env.SUPERGATEWAY_BEARER_ENV

export const requestBearer = (req: Request): string =>
  bearerEnv
    ? ((req.header('authorization') ?? '')
        .match(/^Bearer\s+(.+)$/i)?.[1]
        ?.trim() ?? '')
    : ''

export function withRequestBearer(
  command: ChildCommand,
  req: Request,
): ChildCommand {
  if (!bearerEnv) return command
  const source = typeof command === 'string' ? { stdio: command } : command
  return { ...source, env: { ...source.env, [bearerEnv]: requestBearer(req) } }
}

export function requestSource(
  source: ServerSource,
  req: Request,
): ServerSource {
  return source.stdioCmd === undefined
    ? source
    : { ...source, stdioCmd: withRequestBearer(source.stdioCmd, req) }
}

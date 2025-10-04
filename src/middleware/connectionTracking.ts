import { FastifyRequest, FastifyReply } from "fastify";

// In-memory store for connection logs (in production, you might want to use a proper database)
const connectionLogs: any[] = [];
const MAX_LOGS = 1000; // Keep only the last 1000 entries

export interface ConnectionLogEntry {
  timestamp: Date;
  method: string;
  url: string;
  ip: string;
  userAgent: string;
  sessionId?: string;
  model?: string;
  tokenCount?: number;
  userAgentDetails?: string;
}

export const connectionTracking = async (req: FastifyRequest, reply: FastifyReply, done: () => void) => {
  try {
    // Extract connection details
    const logEntry: ConnectionLogEntry = {
      timestamp: new Date(),
      method: req.method,
      url: req.url,
      ip: req.ip || req.headers['x-forwarded-for'] as string || req.socket.remoteAddress || 'unknown',
      userAgent: req.headers['user-agent'] || 'unknown',
      userAgentDetails: req.headers['user-agent'] || 'unknown',
    };

    // Extract session info if available
    if (req.body && typeof req.body === 'object' && 'metadata' in req.body) {
      const metadata = (req.body as any).metadata;
      if (metadata && metadata.user_id) {
        const parts = metadata.user_id.split("_session_");
        if (parts.length > 1) {
          logEntry.sessionId = parts[1];
        }
      }
    }

    // Extract model info if available
    if (req.body && typeof req.body === 'object' && 'model' in req.body) {
      logEntry.model = (req.body as any).model;
    }

    // Add to logs array
    connectionLogs.push(logEntry);

    // Maintain max log size
    if (connectionLogs.length > MAX_LOGS) {
      connectionLogs.shift();
    }

    // Log to console/server logs
    req.log.info(`[CONNECTION] ${logEntry.ip} - ${logEntry.method} ${logEntry.url} - Session: ${logEntry.sessionId || 'N/A'} - Model: ${logEntry.model || 'N/A'}`);
  } catch (error) {
    req.log.error(`Error in connection tracking: ${error}`);
  }

  done();
};

// Function to get connection logs
export const getConnectionLogs = (limit: number = 100): ConnectionLogEntry[] => {
  return connectionLogs.slice(-limit);
};

// Function to get logs by session ID
export const getLogsBySessionId = (sessionId: string): ConnectionLogEntry[] => {
  return connectionLogs.filter(log => log.sessionId === sessionId);
};

// Function to clear logs
export const clearConnectionLogs = (): void => {
  connectionLogs.length = 0;
};
import { MessageParam } from "@anthropic-ai/sdk/resources/messages";
import { ConnectionLogEntry } from "./connectionTracking";

// In-memory store for query logs
const queryLogs: QueryLogEntry[] = [];
const MAX_QUERY_LOGS = 1000; // Keep only the last 1000 entries

export interface QueryLogEntry extends ConnectionLogEntry {
  queryType: 'message' | 'tool_use' | 'tool_result' | 'unknown';
  contentPreview?: string;
  tokenCount?: number;
  model?: string;
  toolsUsed?: string[];
  responseTokens?: number;
  processingTime?: number;
  userAgentDetails?: string;
}

export const queryLogging = {
  // Log a message request
  logMessage: (entry: Omit<QueryLogEntry, 'queryType'> & { queryType: 'message' }) => {
    const logEntry: QueryLogEntry = {
      ...entry,
      queryType: 'message'
    };

    // Add content preview if messages exist
    if (entry.contentPreview) {
      logEntry.contentPreview = entry.contentPreview.substring(0, 200) + (entry.contentPreview.length > 200 ? '...' : '');
    }

    queryLogs.push(logEntry);

    // Maintain max log size
    if (queryLogs.length > MAX_QUERY_LOGS) {
      queryLogs.shift();
    }
  },

  // Log a tool use request
  logToolUse: (entry: Omit<QueryLogEntry, 'queryType'> & { queryType: 'tool_use', toolsUsed: string[] }) => {
    const logEntry: QueryLogEntry = {
      ...entry,
      queryType: 'tool_use'
    };

    queryLogs.push(logEntry);

    // Maintain max log size
    if (queryLogs.length > MAX_QUERY_LOGS) {
      queryLogs.shift();
    }
  },

  // Log a tool result
  logToolResult: (entry: Omit<QueryLogEntry, 'queryType'> & { queryType: 'tool_result' }) => {
    const logEntry: QueryLogEntry = {
      ...entry,
      queryType: 'tool_result'
    };

    queryLogs.push(logEntry);

    // Maintain max log size
    if (queryLogs.length > MAX_QUERY_LOGS) {
      queryLogs.shift();
    }
  },

  // Get query logs
  getLogs: (limit: number = 100): QueryLogEntry[] => {
    return queryLogs.slice(-limit);
  },

  // Get logs by session ID
  getLogsBySessionId: (sessionId: string): QueryLogEntry[] => {
    return queryLogs.filter(log => log.sessionId === sessionId);
  },

  // Get logs by query type
  getLogsByType: (type: QueryLogEntry['queryType']): QueryLogEntry[] => {
    return queryLogs.filter(log => log.queryType === type);
  },

  // Clear logs
  clearLogs: (): void => {
    queryLogs.length = 0;
  }
};
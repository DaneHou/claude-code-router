# Connection and Query Tracking Implementation Summary

## Features Implemented

1. **Connection Tracking Middleware**
   - Added `src/middleware/connectionTracking.ts` to log all incoming requests
   - Logs IP addresses, timestamps, HTTP methods, URLs, and session IDs
   - In-memory storage with configurable size limit (1000 entries)

2. **Detailed Query Logging**
   - Added `src/utils/queryLogging.ts` for tracking Claude Code queries
   - Logs message content previews, model information, token counts, and tools used
   - Separate logging for messages, tool usage, and tool results

3. **API Endpoints for Log Retrieval**
   - `/api/connection-logs` - Get connection tracking logs
   - `/api/query-logs` - Get detailed query logs
   - `/api/connection-logs` (DELETE) - Clear all logs

4. **Enhanced Configuration**
   - Updated `src/constants.ts` with new config options:
     - `CONNECTION_TRACKING` (default: true)
     - `QUERY_LOGGING` (default: true)
   - Enhanced logging in `src/index.ts` and `src/utils/router.ts`

5. **Monitoring Tools**
   - Created `scripts/monitor-connections.sh` for easy log monitoring
   - Added npm scripts: `npm run monitor` and `npm run monitor:follow`
   - Created `CONNECTION_TRACKING.md` documentation

6. **Docker Integration**
   - Updated `Dockerfile` to include monitoring script and proper volume mounting
   - Created `docker-compose.yml` example for easy deployment

## Key Implementation Details

### Connection Tracking
- Middleware logs all incoming HTTP requests with connection details
- Session IDs extracted from `metadata.user_id` for tracking user sessions
- Logs include IP addresses, user agents, and request details

### Query Logging
- Integrated with the router to log all Claude Code message requests
- Content previews extracted from the last message in conversations
- Token counts calculated for each request
- Tool usage tracked when tools are called by Claude Code

### API Endpoints
- RESTful endpoints allow external monitoring tools to retrieve logs
- JSON format for easy parsing and integration with monitoring systems
- Limit parameter to control number of entries returned

### Docker Integration
- Logs are stored in `~/.claude-code-router/logs/` within the container
- Volume mounting allows access to logs from the host system
- Environment variables control logging behavior

## Usage Examples

### Monitoring from Command Line
```bash
# One-time log check
npm run monitor

# Continuous monitoring
npm run monitor:follow
```

### Accessing Logs via API
```bash
# Get recent connection logs
curl http://localhost:3456/api/connection-logs

# Get recent query logs
curl http://localhost:3456/api/query-logs
```

### Docker Usage
```bash
# View Docker logs
docker logs claude-code-router

# Continuous monitoring
docker logs -f claude-code-router
```

## Configuration Options

In `~/.claude-code-router/config.json`:
```json
{
  "LOG": true,
  "LOG_LEVEL": "info",
  "CONNECTION_TRACKING": true,
  "QUERY_LOGGING": true
}
```

## Log Information Tracked

### Connection Logs
- Timestamp
- IP Address
- HTTP Method
- URL
- Session ID
- User Agent

### Query Logs
- Timestamp
- Session ID
- Query Type (message, tool_use, tool_result)
- Model Used
- Content Preview
- Token Count
- Tools Used

This implementation enables comprehensive monitoring of Claude Code Router usage, providing visibility into connections and queries for both development and production environments, especially when running in Docker containers.
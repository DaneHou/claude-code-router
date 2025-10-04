# Claude Code Router - Connection and Query Tracking

This version of Claude Code Router includes enhanced logging capabilities to track connections and queries from outside as well as display them in Docker logs.

## Features

1. **Connection Tracking**: Logs all incoming connections with IP addresses, timestamps, and session IDs
2. **Query Logging**: Detailed logging of Claude Code queries including content previews and model information
3. **API Endpoints**: RESTful endpoints to retrieve connection and query logs
4. **Docker Integration**: Logs are accessible from Docker containers with volume mounting

## Configuration

To enable connection tracking and query logging, ensure the following settings in your `~/.claude-code-router/config.json`:

```json
{
  "LOG": true,
  "LOG_LEVEL": "info",
  "CONNECTION_TRACKING": true,
  "QUERY_LOGGING": true
}
```

## API Endpoints for Log Retrieval

1. **Get Connection Logs**:
   ```
   GET /api/connection-logs?limit=100
   ```

2. **Get Query Logs**:
   ```
   GET /api/query-logs?limit=100
   ```

3. **Clear All Logs**:
   ```
   DELETE /api/connection-logs
   ```

## Docker Usage

### 1. Using Docker Run

```bash
# Start the router with log volume mounting
docker run -d \
  --name claude-code-router \
  -p 3456:3456 \
  -v ~/.claude-code-router:/root/.claude-code-router \
  -v $(pwd)/logs:/app/logs \
  -e LOG=true \
  -e CONNECTION_TRACKING=true \
  -e QUERY_LOGGING=true \
  your-claude-code-router-image
```

### 2. Using Docker Compose

```yaml
version: '3.8'

services:
  claude-code-router:
    build: .
    ports:
      - "3456:3456"
    volumes:
      - ~/.claude-code-router:/root/.claude-code-router
      - ./logs:/app/logs
    environment:
      - LOG=true
      - LOG_LEVEL=info
      - CONNECTION_TRACKING=true
      - QUERY_LOGGING=true
    restart: unless-stopped
```

## Monitoring Script

A monitoring script is included at `scripts/monitor-connections.sh` that can be used to:

1. **View current logs**:
   ```bash
   ./scripts/monitor-connections.sh
   ```

2. **Continuously monitor logs**:
   ```bash
   ./scripts/monitor-connections.sh -f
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

## Accessing Logs from Docker

### 1. Via Docker Logs Command
```bash
# View real-time logs
docker logs -f claude-code-router

# View recent logs
docker logs claude-code-router --tail 100
```

### 2. Via API Endpoints
```bash
# Get connection logs
curl http://localhost:3456/api/connection-logs

# Get query logs
curl http://localhost:3456/api/query-logs
```

### 3. Via Mounted Volume
Logs are stored in `~/.claude-code-router/logs/` and can be accessed directly if the volume is mounted.

## Example Output

Connection log entry:
```
[CONNECTION] 192.168.1.100 - POST /v1/messages - Session: abc123 - Model: claude-3-5-sonnet
```

Query log entry:
```
{
  "timestamp": "2023-01-01T12:00:00Z",
  "sessionId": "abc123",
  "queryType": "message",
  "model": "claude-3-5-sonnet",
  "contentPreview": "Write a function to calculate fibonacci numbers",
  "tokenCount": 15,
  "toolsUsed": []
}
```
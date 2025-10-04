#!/bin/bash

# Script to monitor Claude Code Router connections and queries
# This script can be used to track connections from outside as well as queries

# Set the router URL (default to localhost)
ROUTER_URL=${ROUTER_URL:-"http://localhost:3456"}

# Function to get connection logs
get_connection_logs() {
  echo "=== Connection Logs ==="
  curl -s "$ROUTER_URL/api/connection-logs?limit=20" | jq '.[] | {timestamp, ip, method, url, sessionId}' 2>/dev/null || echo "Failed to retrieve connection logs"
  echo ""
}

# Function to get query logs
get_query_logs() {
  echo "=== Query Logs ==="
  curl -s "$ROUTER_URL/api/query-logs?limit=20" | jq '.[] | {timestamp, sessionId, queryType, model, contentPreview}' 2>/dev/null || echo "Failed to retrieve query logs"
  echo ""
}

# Function to get both types of logs
get_all_logs() {
  get_connection_logs
  get_query_logs
}

# Check if we're in continuous mode
if [[ "$1" == "-f" ]] || [[ "$1" == "--follow" ]]; then
  echo "Monitoring Claude Code Router connections and queries (press Ctrl+C to stop)..."
  echo "Router URL: $ROUTER_URL"
  echo ""

  while true; do
    get_all_logs
    sleep 5
  done
else
  # One-time log retrieval
  echo "Claude Code Router Connections and Queries"
  echo "Router URL: $ROUTER_URL"
  echo ""
  get_all_logs
fi
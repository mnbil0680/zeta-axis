#!/usr/bin/env bash
# ZetaAxis developer console.
#
# Usage:
#   ./scripts/zetaaxis.sh            Interactive numbered menu
#   ./scripts/zetaaxis.sh <command>  Run one command directly
#   ./scripts/zetaaxis.sh help       Show available commands

set -Eeuo pipefail

ROOT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

PORT="${PORT:-3000}"
API_PORT="${API_PORT:-3001}"
BASE_URL="${BASE_URL:-http://localhost:${PORT}}"
API_URL="${API_URL:-http://localhost:${API_PORT}/api}"
CLIENT_ORIGIN="${CLIENT_ORIGIN:-$BASE_URL}"
CLIENT_DIR="$ROOT_DIR/client"
SERVER_DIR="$ROOT_DIR/server"
LOG_DIR="$ROOT_DIR/.logs"
RUN_DIR="$ROOT_DIR/.run"
FRONTEND_PID_FILE="$RUN_DIR/frontend.pid"
FRONTEND_MODE_FILE="$RUN_DIR/frontend.mode"
FRONTEND_LOG_FILE="$RUN_DIR/frontend.log"
BACKEND_PID_FILE="$RUN_DIR/backend.pid"
BACKEND_MODE_FILE="$RUN_DIR/backend.mode"
BACKEND_LOG_FILE="$RUN_DIR/backend.log"
REPORT_PID_FILE="$RUN_DIR/report.pid"
REPORT_LOG_FILE="$RUN_DIR/report.log"

mkdir -p "$LOG_DIR" "$RUN_DIR"

if [[ -t 1 && -z "${NO_COLOR:-}" && "${TERM:-}" != "dumb" ]]; then
  C_RESET=$'\033[0m'
  C_BOLD=$'\033[1m'
  C_DIM=$'\033[2m'
  C_RED=$'\033[31m'
  C_GREEN=$'\033[32m'
  C_YELLOW=$'\033[33m'
  C_MAGENTA=$'\033[35m'
  C_CYAN=$'\033[36m'
  C_WHITE=$'\033[97m'
else
  C_RESET=''
  C_BOLD=''
  C_DIM=''
  C_RED=''
  C_GREEN=''
  C_YELLOW=''
  C_MAGENTA=''
  C_CYAN=''
  C_WHITE=''
fi

# ---------------------------------------------------------------------------
# Output helpers
# ---------------------------------------------------------------------------

hr() {
  printf '%s%s%s\n' "$C_DIM" "────────────────────────────────────────────────────────────" "$C_RESET"
}

section() {
  printf '\n  %s%s%s\n' "$C_BOLD$C_MAGENTA" "$1" "$C_RESET"
}

info() {
  printf '  %sℹ%s %s\n' "$C_CYAN" "$C_RESET" "$1"
}

success() {
  printf '  %s✔%s %s\n' "$C_GREEN" "$C_RESET" "$1"
}

warn() {
  printf '  %s⚠%s %s\n' "$C_YELLOW" "$C_RESET" "$1"
}

error() {
  printf '  %s✖%s %s\n' "$C_RED" "$C_RESET" "$1" >&2
}

pause() {
  [[ -t 0 ]] || return 0
  printf '\n  %sPress Enter to return to the menu…%s' "$C_DIM" "$C_RESET"
  read -r _ || true
}

confirm() {
  local prompt="$1" default="${2:-N}" answer
  [[ -t 0 ]] || return 1

  if [[ "$default" == "Y" ]]; then
    prompt="$prompt [Y/n] "
  else
    prompt="$prompt [y/N] "
  fi

  read -r -p "$(printf '  %s%s%s' "$C_YELLOW" "$prompt" "$C_RESET")" answer
  answer="${answer:-$default}"
  [[ "$answer" =~ ^[Yy]$ ]]
}

timestamp() {
  date '+%Y%m%d-%H%M%S'
}

clock() {
  date '+%H:%M:%S'
}

slugify() {
  local slug
  slug="$(printf '%s' "$1" | tr '[:upper:]' '[:lower:]' | sed -E 's/[^a-z0-9]+/-/g; s/^-+//; s/-+$//')"
  printf '%s' "${slug:-task}"
}

display_path() {
  local path="$1"
  printf '%s' "${path#"$ROOT_DIR"/}"
}

truncate_text() {
  local text="$1" max="$2"
  if ((${#text} > max)); then
    printf '%s…' "${text:0:max-1}"
  else
    printf '%s' "$text"
  fi
}

repeat_char() {
  local char="$1" count="$2" spaces
  printf -v spaces '%*s' "$count" ''
  printf '%s' "${spaces// /$char}"
}

BOX_WIDTH=62

box_top() {
  local title="ZetaAxis Dev Console" line fill
  line="─ ${title} "
  fill=$((BOX_WIDTH - 2 - ${#line}))
  printf '%s╭─ %s%s%s %s%s╮%s\n' \
    "$C_MAGENTA" "$C_BOLD$C_WHITE" "$title" "$C_RESET$C_MAGENTA" \
    "$(repeat_char '─' "$fill")" "$C_RESET"
}

box_line() {
  local text width
  width=$((BOX_WIDTH - 4))
  text="$(truncate_text "$1" "$width")"
  printf '%s│%s %-*s %s│%s\n' "$C_MAGENTA" "$C_RESET" "$width" "$text" "$C_MAGENTA" "$C_RESET"
}

box_bottom() {
  printf '%s╰%s╯%s\n' "$C_MAGENTA" "$(repeat_char '─' "$((BOX_WIDTH - 2))")" "$C_RESET"
}

# ---------------------------------------------------------------------------
# Task execution
# ---------------------------------------------------------------------------

run_task() {
  local label="$1"
  shift

  local slug log started finished duration status
  slug="$(slugify "$label")"
  log="$LOG_DIR/${slug}-$(timestamp).log"
  started="$(date +%s)"

  printf '\n  %s[%s]%s %s▶ %s%s\n' \
    "$C_DIM" "$(clock)" "$C_RESET" "$C_CYAN" "$label" "$C_RESET"
  printf '  %slog: %s%s\n' "$C_DIM" "$(display_path "$log")" "$C_RESET"

  set +e
  "$@" >>"$log" 2>&1
  status=$?
  set -e

  finished="$(date +%s)"
  duration=$((finished - started))

  if ((status == 0)); then
    printf '  %s[%s]%s %s✔ %s completed%s %s(%ss)%s\n' \
      "$C_DIM" "$(clock)" "$C_RESET" "$C_GREEN" "$label" "$C_RESET" "$C_DIM" "$duration" "$C_RESET"
    return 0
  fi

  printf '  %s[%s]%s %s✖ %s failed%s %s(%ss, exit %s)%s\n' \
    "$C_DIM" "$(clock)" "$C_RESET" "$C_RED" "$label" "$C_RESET" "$C_DIM" "$duration" "$status" "$C_RESET"
  if [[ -s "$log" ]]; then
    printf '\n  %sLast 25 log lines:%s\n' "$C_DIM" "$C_RESET"
    tail -n 25 "$log" | sed 's/^/    /'
  fi
  return "$status"
}

# ---------------------------------------------------------------------------
# Frontend / backend process helpers
# ---------------------------------------------------------------------------

target_label() {
  case "$1" in
    frontend) printf 'Frontend' ;;
    backend) printf 'Backend' ;;
    *) return 1 ;;
  esac
}

target_dir() {
  case "$1" in
    frontend) printf '%s' "$CLIENT_DIR" ;;
    backend) printf '%s' "$SERVER_DIR" ;;
    *) return 1 ;;
  esac
}

target_pid_file() {
  case "$1" in
    frontend) printf '%s' "$FRONTEND_PID_FILE" ;;
    backend) printf '%s' "$BACKEND_PID_FILE" ;;
    *) return 1 ;;
  esac
}

target_mode_file() {
  case "$1" in
    frontend) printf '%s' "$FRONTEND_MODE_FILE" ;;
    backend) printf '%s' "$BACKEND_MODE_FILE" ;;
    *) return 1 ;;
  esac
}

target_log_pointer() {
  case "$1" in
    frontend) printf '%s' "$FRONTEND_LOG_FILE" ;;
    backend) printf '%s' "$BACKEND_LOG_FILE" ;;
    *) return 1 ;;
  esac
}

target_port() {
  case "$1" in
    frontend) printf '%s' "$PORT" ;;
    backend) printf '%s' "$API_PORT" ;;
    *) return 1 ;;
  esac
}

target_url() {
  case "$1" in
    frontend) printf '%s' "$BASE_URL" ;;
    backend) printf '%s' "$API_URL" ;;
    *) return 1 ;;
  esac
}

target_health_url() {
  case "$1" in
    frontend) printf '%s' "$BASE_URL" ;;
    backend) printf '%s/health' "$API_URL" ;;
    *) return 1 ;;
  esac
}

port_pid_for() {
  local target_port="$1" pid=''

  if command -v lsof >/dev/null 2>&1; then
    pid="$(lsof -nP -iTCP:"$target_port" -sTCP:LISTEN -t 2>/dev/null | head -n 1 || true)"
  fi

  if [[ -z "$pid" ]] && command -v fuser >/dev/null 2>&1; then
    pid="$(fuser -n tcp "$target_port" 2>/dev/null | tr -s ' ' '\n' | grep -E '^[0-9]+$' | head -n 1 || true)"
  fi

  if [[ -z "$pid" ]] && command -v ss >/dev/null 2>&1; then
    pid="$(ss -ltnp "sport = :$target_port" 2>/dev/null | sed -n 's/.*pid=\([0-9][0-9]*\).*/\1/p' | head -n 1 || true)"
  fi

  [[ -n "$pid" ]] && printf '%s' "$pid"
}

port_pid_by_number() {
  port_pid_for "$1"
}

process_port_pid() {
  port_pid_for "$(target_port "$1")"
}

managed_pid_for() {
  local target="$1" pid_file pid=''
  pid_file="$(target_pid_file "$target")"
  if [[ -s "$pid_file" ]]; then
    pid="$(<"$pid_file")"
    if [[ "$pid" =~ ^[0-9]+$ ]] && kill -0 "$pid" 2>/dev/null; then
      printf '%s' "$pid"
      return 0
    fi
    rm -f "$pid_file"
  fi
  return 1
}

process_mode_for() {
  local target="$1" mode_file
  mode_file="$(target_mode_file "$target")"
  if [[ -s "$mode_file" ]]; then
    cat "$mode_file"
  else
    printf 'unknown'
  fi
}

process_short_status() {
  local target="$1" pid
  if pid="$(managed_pid_for "$target")"; then
    printf 'running · %s · PID %s' "$(process_mode_for "$target")" "$pid"
  elif pid="$(process_port_pid "$target")"; then
    printf 'running · external · PID %s' "$pid"
  else
    printf 'stopped'
  fi
}

process_status_plain() {
  local target="$1" pid url port
  url="$(target_url "$target")"
  port="$(target_port "$target")"
  if pid="$(managed_pid_for "$target")"; then
    printf 'running · %s · PID %s · %s' "$(process_mode_for "$target")" "$pid" "$url"
  elif pid="$(process_port_pid "$target")"; then
    printf 'running · external · PID %s · %s' "$pid" "$url"
  else
    printf 'stopped · port %s' "$port"
  fi
}

process_status_colored() {
  local target="$1" pid url port label
  label="$(target_label "$target")"
  url="$(target_url "$target")"
  port="$(target_port "$target")"
  if pid="$(managed_pid_for "$target")"; then
    printf '%s●%s %s · running · %s · PID %s · %s' \
      "$C_GREEN" "$C_RESET" "$label" "$(process_mode_for "$target")" "$pid" "$url"
  elif pid="$(process_port_pid "$target")"; then
    printf '%s●%s %s · running · external · PID %s · %s' \
      "$C_YELLOW" "$C_RESET" "$label" "$pid" "$url"
  else
    printf '%s○%s %s · stopped · port %s' "$C_DIM" "$C_RESET" "$label" "$port"
  fi
}

status_frontend() {
  process_status_colored frontend
  printf '\n'
}

status_backend() {
  process_status_colored backend
  printf '\n'
}

status_all() {
  process_status_colored frontend
  printf '\n'
  process_status_colored backend
  printf '\n'
}

wait_for_url() {
  local url="$1" attempts="${2:-60}" i code
  for ((i = 0; i < attempts; i++)); do
    code="$(curl -s -o /dev/null -w '%{http_code}' --max-time 2 "$url" 2>/dev/null || true)"
    if [[ "$code" == 2* || "$code" == 3* ]]; then
      return 0
    fi
    sleep 1
  done
  return 1
}

wait_for_http_any() {
  local url="$1" attempts="${2:-60}" i code
  for ((i = 0; i < attempts; i++)); do
    code="$(curl -s -o /dev/null -w '%{http_code}' --max-time 2 "$url" 2>/dev/null || true)"
    if [[ -n "$code" && "$code" != "000" ]]; then
      return 0
    fi
    sleep 1
  done
  return 1
}

ensure_frontend_build() {
  if [[ ! -f "$CLIENT_DIR/.next/BUILD_ID" ]]; then
    warn "No production frontend build found in client/.next."
    if confirm "Build the frontend now?" Y; then
      run_task "Frontend production build" bun run --cwd client build || return $?
    else
      return 1
    fi
  fi
}

ensure_backend_build() {
  if [[ ! -f "$SERVER_DIR/dist/main.js" ]]; then
    warn "No production backend build found in server/dist."
    if confirm "Build the backend now?" Y; then
      run_task "Backend production build" bun run --cwd server build || return $?
    else
      return 1
    fi
  fi
}

ensure_stack_build() {
  if [[ ! -f "$CLIENT_DIR/.next/BUILD_ID" || ! -f "$SERVER_DIR/dist/main.js" ]]; then
    warn "No production build found for the frontend and backend."
    if confirm "Run a production build now?" Y; then
      run_task "Production build" bun run build || return $?
    else
      return 1
    fi
  fi
}

launch_process() {
  local target="$1" mode="$2"
  local label url port cwd pid log pid_file mode_file pointer_file command env_vars

  label="$(target_label "$target")"
  url="$(target_url "$target")"
  port="$(target_port "$target")"
  cwd="$(target_dir "$target")"
  pid_file="$(target_pid_file "$target")"
  mode_file="$(target_mode_file "$target")"
  pointer_file="$(target_log_pointer "$target")"

  if [[ ! -d "$cwd" ]]; then
    error "$label directory not found: $(display_path "$cwd")"
    return 1
  fi

  if pid="$(managed_pid_for "$target")"; then
    warn "$label is already running in $(process_mode_for "$target") mode (PID $pid)."
    return 1
  fi

  if pid="$(process_port_pid "$target")"; then
    warn "Port $port is already used by an unmanaged process (PID $pid)."
    if [[ "$target" == "frontend" ]]; then
      warn "Stop it first, or run with a different PORT."
    else
      warn "Stop it first, or run with a different API_PORT."
    fi
    return 1
  fi

  case "$target:$mode" in
    frontend:development)
      env_vars="PORT=$(printf '%q' "$PORT") API_PORT=$(printf '%q' "$API_PORT") API_URL=$(printf '%q' "$API_URL") NEXT_TELEMETRY_DISABLED=1"
      command="cd $(printf '%q' "$cwd") && exec env $env_vars bun run dev"
      ;;
    frontend:production)
      env_vars="PORT=$(printf '%q' "$PORT") API_PORT=$(printf '%q' "$API_PORT") API_URL=$(printf '%q' "$API_URL") NEXT_TELEMETRY_DISABLED=1"
      command="cd $(printf '%q' "$cwd") && exec env $env_vars bun run start"
      ;;
    backend:development)
      env_vars="API_PORT=$(printf '%q' "$API_PORT") PORT=$(printf '%q' "$port") CLIENT_ORIGIN=$(printf '%q' "$CLIENT_ORIGIN")"
      if [[ -n "${ZETAAXIS_DATA_DIR:-}" ]]; then
        env_vars+=" ZETAAXIS_DATA_DIR=$(printf '%q' "$ZETAAXIS_DATA_DIR")"
      fi
      command="cd $(printf '%q' "$cwd") && exec env $env_vars bun run dev"
      ;;
    backend:production)
      env_vars="API_PORT=$(printf '%q' "$API_PORT") PORT=$(printf '%q' "$port") CLIENT_ORIGIN=$(printf '%q' "$CLIENT_ORIGIN")"
      if [[ -n "${ZETAAXIS_DATA_DIR:-}" ]]; then
        env_vars+=" ZETAAXIS_DATA_DIR=$(printf '%q' "$ZETAAXIS_DATA_DIR")"
      fi
      command="cd $(printf '%q' "$cwd") && exec env $env_vars bun run start:prod"
      ;;
    *)
      error "Unknown process/mode: $target/$mode"
      return 1
      ;;
  esac

  log="$LOG_DIR/${target}-${mode}-$(timestamp).log"
  info "Starting $label ($mode) on $url"
  printf '  %slog: %s%s\n' "$C_DIM" "$(display_path "$log")" "$C_RESET"

  if command -v setsid >/dev/null 2>&1; then
    setsid bash -lc "$command" >>"$log" 2>&1 &
  else
    bash -lc "$command" >>"$log" 2>&1 &
  fi
  pid=$!

  printf '%s\n' "$pid" >"$pid_file"
  printf '%s\n' "$mode" >"$mode_file"
  printf '%s\n' "$log" >"$pointer_file"
}

wait_for_process() {
  local target="$1" attempts="${2:-90}"
  local label url health_url mode pid log pointer_file ready=0

  label="$(target_label "$target")"
  url="$(target_url "$target")"
  health_url="$(target_health_url "$target")"
  mode="$(process_mode_for "$target")"
  pid="$(managed_pid_for "$target" || true)"
  pointer_file="$(target_log_pointer "$target")"

  printf '  %sWaiting for %s to respond…%s\n' "$C_DIM" "$label" "$C_RESET"
  if [[ "$target" == "frontend" ]]; then
    if wait_for_http_any "$health_url" "$attempts"; then
      ready=1
    fi
  else
    if wait_for_url "$health_url" "$attempts"; then
      ready=1
    fi
  fi

  if ((ready == 1)); then
    success "$label ready: $url"
    success "Mode: $mode · PID: $pid"
    return 0
  fi

  error "$label did not respond within ${attempts} seconds."
  if [[ -s "$pointer_file" ]]; then
    log="$(<"$pointer_file")"
    if [[ -s "$log" ]]; then
      printf '\n  %sLast 25 log lines:%s\n' "$C_DIM" "$C_RESET"
      tail -n 25 "$log" | sed 's/^/    /'
    fi
  fi

  if [[ -n "$pid" ]]; then
    kill -TERM -- "-$pid" 2>/dev/null || kill -TERM "$pid" 2>/dev/null || true
    sleep 0.5
    kill -KILL -- "-$pid" 2>/dev/null || kill -KILL "$pid" 2>/dev/null || true
  fi
  rm -f "$(target_pid_file "$target")" "$(target_mode_file "$target")"
  return 1
}

start_process() {
  local target="$1" mode="$2"
  launch_process "$target" "$mode" || return $?
  wait_for_process "$target" 90
}

launch_stack_modes() {
  local frontend_mode="$1" backend_mode="$2"

  launch_process frontend "$frontend_mode" || return $?
  if ! launch_process backend "$backend_mode"; then
    warn "Backend failed to launch; stopping frontend."
    stop_process frontend >/dev/null 2>&1 || true
    return 1
  fi

  if ! wait_for_process frontend 90; then
    stop_process backend >/dev/null 2>&1 || true
    return 1
  fi
  if ! wait_for_process backend 90; then
    stop_process frontend >/dev/null 2>&1 || true
    return 1
  fi
}

start_frontend_mode() {
  local mode="$1"
  if [[ "$mode" == "production" ]]; then
    ensure_frontend_build || return $?
  fi
  start_process frontend "$mode"
}

start_backend_mode() {
  local mode="$1"
  if [[ "$mode" == "production" ]]; then
    ensure_backend_build || return $?
  fi
  start_process backend "$mode"
}

start_frontend_dev() {
  start_frontend_mode development
}

start_frontend_prod() {
  start_frontend_mode production
}

start_backend_dev() {
  start_backend_mode development
}

start_backend_prod() {
  start_backend_mode production
}

start_stack() {
  local mode="$1"
  if [[ "$mode" == "production" ]]; then
    ensure_stack_build || return $?
  fi
  launch_stack_modes "$mode" "$mode"
}

start_dev() {
  start_stack development
}

start_prod() {
  start_stack production
}

stop_process() {
  local target="$1" label url port pid pid_file mode_file
  local was_managed=0 stopped=0 i

  label="$(target_label "$target")"
  url="$(target_url "$target")"
  port="$(target_port "$target")"
  pid_file="$(target_pid_file "$target")"
  mode_file="$(target_mode_file "$target")"

  if pid="$(managed_pid_for "$target")"; then
    info "Stopping managed $label ($(process_mode_for "$target")) server (PID $pid)…"
    kill -TERM -- "-$pid" 2>/dev/null || kill -TERM "$pid" 2>/dev/null || true
    was_managed=1
    stopped=1
  elif pid="$(process_port_pid "$target")"; then
    warn "$label port $port is owned by an unmanaged process (PID $pid)."
    if confirm "Stop that process?" N; then
      kill -TERM "$pid" 2>/dev/null || true
      stopped=1
    else
      info "Left the external $label process running."
      return 1
    fi
  else
    info "No $label server is running on port $port."
    rm -f "$pid_file" "$mode_file"
    return 0
  fi

  if ((stopped == 1)); then
    for ((i = 0; i < 20; i++)); do
      if ! kill -0 "$pid" 2>/dev/null; then
        break
      fi
      sleep 0.25
    done

    if kill -0 "$pid" 2>/dev/null; then
      warn "$label did not stop gracefully; forcing it to exit."
      if ((was_managed == 1)); then
        kill -KILL -- "-$pid" 2>/dev/null || kill -KILL "$pid" 2>/dev/null || true
      else
        kill -KILL "$pid" 2>/dev/null || true
      fi
    fi

    rm -f "$pid_file" "$mode_file"
    success "$label stopped."
  fi

  return 0
}

stop_frontend() {
  stop_process frontend
}

stop_backend() {
  stop_process backend
}

stop_stack() {
  local failed=0
  stop_process frontend || failed=1
  stop_process backend || failed=1
  return "$failed"
}

restart_process() {
  local target="$1" mode
  mode="$(process_mode_for "$target")"
  if [[ "$mode" != "development" && "$mode" != "production" ]]; then
    mode="development"
  fi

  if managed_pid_for "$target" >/dev/null || [[ -n "$(process_port_pid "$target")" ]]; then
    stop_process "$target" || return $?
    sleep 1
  fi

  if [[ "$target" == "frontend" ]]; then
    start_frontend_mode "$mode"
  else
    start_backend_mode "$mode"
  fi
}

restart_frontend() {
  restart_process frontend
}

restart_backend() {
  restart_process backend
}

restart_stack() {
  local frontend_mode backend_mode running=0

  frontend_mode="$(process_mode_for frontend)"
  backend_mode="$(process_mode_for backend)"
  if [[ "$frontend_mode" != "development" && "$frontend_mode" != "production" ]]; then
    frontend_mode="development"
  fi
  if [[ "$backend_mode" != "development" && "$backend_mode" != "production" ]]; then
    backend_mode="development"
  fi

  if managed_pid_for frontend >/dev/null || [[ -n "$(process_port_pid frontend)" ]]; then
    running=1
  fi
  if managed_pid_for backend >/dev/null || [[ -n "$(process_port_pid backend)" ]]; then
    running=1
  fi

  if ((running == 1)); then
    stop_stack || return $?
    sleep 1
  fi

  if [[ "$frontend_mode" == "production" ]]; then
    ensure_frontend_build || return $?
  fi
  if [[ "$backend_mode" == "production" ]]; then
    ensure_backend_build || return $?
  fi

  launch_stack_modes "$frontend_mode" "$backend_mode"
}

check_health_target() {
  local label="$1" url="$2" code time_total
  code="$(curl -sS -o /dev/null -w '%{http_code}' --max-time 5 "$url" 2>/dev/null || true)"
  time_total="$(curl -sS -o /dev/null -w '%{time_total}' --max-time 5 "$url" 2>/dev/null || true)"

  if [[ "$code" == 2* || "$code" == 3* ]]; then
    success "$label HTTP $code · ${time_total}s · $url"
    return 0
  fi

  if [[ "$code" == "000" || -z "$code" ]]; then
    error "No response from $url"
  else
    error "HTTP $code from $url"
  fi
  return 1
}

check_frontend_health() {
  check_health_target "Frontend" "$BASE_URL"
}

check_backend_health() {
  check_health_target "Backend" "$API_URL/health"
}

health_check() {
  local ok=0
  check_frontend_health || ok=1
  check_backend_health || ok=1
  return "$ok"
}

show_process_logs() {
  local target="$1" label pointer_file log=''
  label="$(target_label "$target")"
  pointer_file="$(target_log_pointer "$target")"

  if [[ -s "$pointer_file" ]]; then
    log="$(<"$pointer_file")"
    if [[ ! -f "$log" ]]; then
      log=''
    fi
  fi
  if [[ -z "$log" ]]; then
    log="$(find "$LOG_DIR" -maxdepth 1 -type f -name "${target}-*.log" -printf '%T@ %p\n' 2>/dev/null \
      | sort -nr | head -n 1 | cut -d' ' -f2- || true)"
  fi

  if [[ -z "$log" || ! -f "$log" ]]; then
    info "No $label log found yet."
    return 0
  fi

  printf '  %s%s log: %s%s\n\n' "$C_DIM" "$label" "$(display_path "$log")" "$C_RESET"
  if [[ -t 1 ]] && command -v less >/dev/null 2>&1; then
    less -R +G "$log" || true
  else
    tail -n 200 "$log"
  fi
}

show_frontend_logs() {
  show_process_logs frontend
}

show_backend_logs() {
  show_process_logs backend
}

show_stack_logs() {
  show_process_logs frontend
  show_process_logs backend
}

# ---------------------------------------------------------------------------
# Playwright report server
# ---------------------------------------------------------------------------

report_pid() {
  local pid=''
  if [[ -s "$REPORT_PID_FILE" ]]; then
    pid="$(<"$REPORT_PID_FILE")"
    if [[ "$pid" =~ ^[0-9]+$ ]] && kill -0 "$pid" 2>/dev/null; then
      printf '%s' "$pid"
      return 0
    fi
    rm -f "$REPORT_PID_FILE"
  fi
  return 1
}

stop_report() {
  local pid
  if pid="$(report_pid)"; then
    kill -TERM -- "-$pid" 2>/dev/null || kill -TERM "$pid" 2>/dev/null || true
    rm -f "$REPORT_PID_FILE"
    success "Playwright report server stopped."
  else
    info "Playwright report server is not running."
  fi
}

open_report() {
  local pid existing
  if [[ ! -f "$ROOT_DIR/client/playwright-report/index.html" ]]; then
    warn "No Playwright report found. Run E2E tests first."
    return 1
  fi

  if pid="$(report_pid)"; then
    info "Playwright report is already running (PID $pid)."
    info "Open: http://127.0.0.1:9323"
    return 0
  fi

  if existing="$(port_pid_by_number 9323)"; then
    warn "Port 9323 is already used by process $existing."
    return 1
  fi

  info "Starting Playwright report server…"
  if command -v setsid >/dev/null 2>&1; then
    setsid bash -lc "cd '$ROOT_DIR/client' && exec bunx playwright show-report --host 127.0.0.1 --port 9323" \
      >>"$REPORT_LOG_FILE" 2>&1 &
  else
    bash -lc "cd '$ROOT_DIR/client' && exec bunx playwright show-report --host 127.0.0.1 --port 9323" \
      >>"$REPORT_LOG_FILE" 2>&1 &
  fi
  pid=$!
  printf '%s\n' "$pid" >"$REPORT_PID_FILE"

  if wait_for_url "http://127.0.0.1:9323" 20; then
    success "Playwright report: http://127.0.0.1:9323"
    if [[ -n "${DISPLAY:-}${WAYLAND_DISPLAY:-}" ]] && command -v xdg-open >/dev/null 2>&1; then
      xdg-open "http://127.0.0.1:9323" >/dev/null 2>&1 || true
    fi
    info "Run 'report' again to stop it, or use 'stop-report'."
    return 0
  fi

  error "Playwright report server did not start."
  tail -n 20 "$REPORT_LOG_FILE" 2>/dev/null | sed 's/^/    /' || true
  kill -TERM -- "-$pid" 2>/dev/null || kill -TERM "$pid" 2>/dev/null || true
  rm -f "$REPORT_PID_FILE"
  return 1
}

toggle_report() {
  if report_pid >/dev/null; then
    if confirm "Playwright report is running. Stop it?" N; then
      stop_report
    else
      info "Report remains available at http://127.0.0.1:9323"
    fi
  else
    open_report
  fi
}

# ---------------------------------------------------------------------------
# Dependency and project tasks
# ---------------------------------------------------------------------------

dependency_row() {
  local name="$1" status="$2" detail="$3" color="$C_GREEN" icon="✔"
  if [[ "$status" == "warn" ]]; then
    color="$C_YELLOW"
    icon="⚠"
  elif [[ "$status" == "fail" ]]; then
    color="$C_RED"
    icon="✖"
  fi
  printf '  %s%s%s %-22s %s%s%s\n' "$color" "$icon" "$C_RESET" "$name" "$C_DIM" "$detail" "$C_RESET"
}

check_dependencies() {
  local failed=0
  local bun_version node_version next_version branch installed playwright_version
  local playwright_cache chromium_dir

  printf '\n  %sDependency check%s\n' "$C_BOLD$C_CYAN" "$C_RESET"
  hr

  if command -v bun >/dev/null 2>&1; then
    bun_version="$(bun --version 2>/dev/null || printf 'unknown')"
    dependency_row "bun" ok "$bun_version"
  else
    dependency_row "bun" fail "not found"
    failed=1
  fi

  if command -v node >/dev/null 2>&1; then
    node_version="$(node --version 2>/dev/null || printf 'unknown')"
    dependency_row "node" ok "$node_version"
  else
    dependency_row "node" fail "not found"
    failed=1
  fi

  if command -v git >/dev/null 2>&1; then
    branch="$(git branch --show-current 2>/dev/null || printf 'detached')"
    dependency_row "git" ok "branch: ${branch:-detached}"
  else
    dependency_row "git" warn "not found"
  fi

  if [[ -f "$ROOT_DIR/package.json" ]]; then
    next_version="$(node -p "require('./client/package.json').dependencies.next" 2>/dev/null || printf 'unknown')"
    dependency_row "client/package.json" ok "next ${next_version}"
  else
    dependency_row "client/package.json" fail "missing"
    failed=1
  fi

  if [[ -f "$ROOT_DIR/server/package.json" ]]; then
    dependency_row "server/package.json" ok "NestJS on Bun"
  else
    dependency_row "server/package.json" fail "missing"
    failed=1
  fi

  if [[ -d "$ROOT_DIR/node_modules" || ( -d "$CLIENT_DIR/node_modules" && -d "$SERVER_DIR/node_modules" ) ]]; then
    installed="$(bun pm ls 2>/dev/null | head -n 1 || true)"
    dependency_row "node_modules" ok "${installed:-installed}"
  else
    dependency_row "node_modules" fail "missing · run install"
    failed=1
  fi

  if [[ -f "$ROOT_DIR/bun.lock" ]]; then
    dependency_row "bun.lock" ok "present"
  else
    dependency_row "bun.lock" warn "missing"
  fi

  if command -v bun >/dev/null 2>&1; then
    playwright_version="$(bunx playwright --version 2>/dev/null || true)"
    if [[ -n "$playwright_version" ]]; then
      dependency_row "playwright" ok "$playwright_version"
    else
      dependency_row "playwright" warn "not available"
    fi
  fi

  playwright_cache="${PLAYWRIGHT_BROWSERS_PATH:-$HOME/.cache/ms-playwright}"
  chromium_dir="$(find "$playwright_cache" -maxdepth 1 -type d -name 'chromium-*' 2>/dev/null | head -n 1 || true)"
  if [[ -n "$chromium_dir" ]]; then
    dependency_row "playwright chromium" ok "$(basename "$chromium_dir")"
  else
    dependency_row "playwright chromium" warn "not installed · run: bunx playwright install chromium"
  fi

  for command_name in curl lsof setsid; do
    if command -v "$command_name" >/dev/null 2>&1; then
      dependency_row "$command_name" ok "available"
    else
      dependency_row "$command_name" warn "not found (some features may be limited)"
    fi
  done

  hr
  if ((failed == 0)); then
    success "Core dependencies are ready."
    return 0
  fi

  error "Some required dependencies are missing."
  return 1
}

install_dependencies() {
  run_task "Install dependencies" bun install
}

audit_dependencies() {
  run_task "Audit dependencies" bun pm scan
}

run_unit() {
  run_task "Unit tests" bun run test:unit
}

run_coverage() {
  run_task "Unit tests with coverage" bun run test:coverage
}

run_frontend_unit() {
  run_task "Frontend unit tests" bun run --cwd client test
}

run_backend_unit() {
  run_task "Backend unit tests" bun run --cwd server test
}

run_frontend_coverage() {
  run_task "Frontend unit tests with coverage" bun run --cwd client test:coverage
}

run_backend_coverage() {
  run_task "Backend unit tests with coverage" bun run --cwd server test:cov
}

run_backend_e2e() {
  run_task "Backend E2E tests" bun run --cwd server test:e2e
}

run_frontend_lint() {
  run_task "Frontend lint" bun run --cwd client lint
}

run_backend_lint() {
  run_task "Backend lint" bun run --cwd server lint
}

run_frontend_typecheck() {
  run_task "Frontend typecheck" bash -c "bun run --cwd client typegen && bun run --cwd client typecheck"
}

run_backend_typecheck() {
  run_task "Backend typecheck" bun run --cwd server typecheck
}

run_frontend_build() {
  run_task "Frontend production build" bun run --cwd client build
}

run_backend_build() {
  run_task "Backend production build" bun run --cwd server build
}

e2e_preflight() {
  local pid
  if pid="$(managed_pid_for frontend)"; then
    warn "A managed frontend server is running (PID $pid, $(process_mode_for frontend))."
  elif pid="$(process_port_pid frontend)"; then
    warn "Frontend port $PORT is used by an unmanaged process (PID $pid)."
  fi
  if pid="$(managed_pid_for backend)"; then
    warn "A managed backend server is running (PID $pid, $(process_mode_for backend))."
  elif pid="$(process_port_pid backend)"; then
    warn "Backend port $API_PORT is used by an unmanaged process (PID $pid)."
  fi
  if managed_pid_for frontend >/dev/null || managed_pid_for backend >/dev/null \
    || [[ -n "$(process_port_pid frontend)" || -n "$(process_port_pid backend)" ]]; then
    warn "Playwright will reuse running servers; stop them if you want isolated test data."
  fi
}

run_e2e() {
  e2e_preflight
  run_task "Playwright E2E tests" bun run test:e2e
}

run_e2e_headed() {
  if [[ -z "${DISPLAY:-}${WAYLAND_DISPLAY:-}" ]]; then
    warn "No graphical display detected. Use headless E2E or the UI on a desktop session."
    return 1
  fi
  e2e_preflight
  run_task "Playwright E2E tests (headed)" bun run test:e2e:headed
}

run_e2e_ui() {
  if [[ -z "${DISPLAY:-}${WAYLAND_DISPLAY:-}" ]]; then
    warn "No graphical display detected. Playwright UI needs a desktop session."
    return 1
  fi
  e2e_preflight
  info "Starting Playwright UI. Close it to return."
  bun run test:e2e:ui
}

run_lint() {
  run_task "Lint" bun run lint
}

run_typecheck() {
  run_task "Typecheck" bun run typecheck
}

run_build() {
  run_task "Production build" bun run build
}

run_full_check() {
  local failed=0

  run_task "Lint" bun run lint || failed=1
  if ((failed == 0)); then
    run_task "Typecheck" bun run typecheck || failed=1
  fi
  if ((failed == 0)); then
    run_task "Unit tests with coverage" bun run test:coverage || failed=1
  fi
  if ((failed == 0)); then
    run_task "Production build" bun run build || failed=1
  fi
  if ((failed == 0)); then
    e2e_preflight
    run_task "Playwright E2E tests" bun run test:e2e || failed=1
  fi

  hr
  if ((failed == 0)); then
    success "Full check passed."
    return 0
  fi
  error "Full check failed. Review the failed task above."
  return 1
}

clean_artifacts() {
  info "This removes generated build, coverage, test, and E2E data:"
  info "  client/.next  coverage  playwright-report  test-results  server/dist  .data/e2e"
  if ! confirm "Continue with cleanup?" N; then
    info "Cleanup cancelled."
    return 1
  fi

  local paths=(
    "$ROOT_DIR/client/.next"
    "$ROOT_DIR/client/coverage"
    "$ROOT_DIR/client/playwright-report"
    "$ROOT_DIR/client/test-results"
    "$ROOT_DIR/client/blob-report"
    "$ROOT_DIR/server/dist"
    "$ROOT_DIR/.data/e2e"
  )
  local path
  for path in "${paths[@]}"; do
    if [[ -e "$path" ]]; then
      rm -rf -- "$path"
      success "Removed $(display_path "$path")"
    fi
  done
  success "Generated artifacts cleaned."
}

show_diagnostics() {
  local branch bun_version node_version next_version pid
  branch="$(git branch --show-current 2>/dev/null || printf 'detached')"
  bun_version="$(bun --version 2>/dev/null || printf 'unknown')"
  node_version="$(node --version 2>/dev/null || printf 'unknown')"
  next_version="$(node -p "require('./client/package.json').dependencies.next" 2>/dev/null || printf 'unknown')"

  printf '\n  %sProject diagnostics%s\n' "$C_BOLD$C_CYAN" "$C_RESET"
  hr
  printf '  %-20s %s\n' "Project" "$(basename "$ROOT_DIR")"
  printf '  %-20s %s\n' "Root" "$ROOT_DIR"
  printf '  %-20s %s\n' "Branch" "${branch:-detached}"
  printf '  %-20s %s\n' "Bun" "$bun_version"
  printf '  %-20s %s\n' "Node" "$node_version"
  printf '  %-20s %s\n' "Next" "$next_version"
  printf '  %-20s %s\n' "Frontend URL" "$BASE_URL"
  printf '  %-20s %s\n' "Backend URL" "$API_URL"
  printf '  %-20s %s\n' "Frontend" "$(process_status_plain frontend)"
  printf '  %-20s %s\n' "Backend" "$(process_status_plain backend)"
  if pid="$(report_pid)"; then
    printf '  %-20s %s\n' "Playwright report" "running (PID $pid) · http://127.0.0.1:9323"
  else
    printf '  %-20s %s\n' "Playwright report" "stopped"
  fi
  printf '  %-20s %s\n' "Logs" "$(display_path "$LOG_DIR")"
  hr

  if command -v bun >/dev/null 2>&1 && [[ -d "$ROOT_DIR/client" ]]; then
    printf '\n  %sNext environment:%s\n' "$C_DIM" "$C_RESET"
    (cd "$ROOT_DIR/client" && bunx next info 2>/dev/null) | sed 's/^/    /' || true
  fi
}

show_help() {
  cat <<EOF

  ${C_BOLD}ZetaAxis Dev Console${C_RESET}

  ${C_BOLD}Interactive menu:${C_RESET}
    ./scripts/zetaaxis.sh

  ${C_BOLD}Frontend · Next.js (client/):${C_RESET}
    frontend [option]             Open the frontend console, or run one option
                                  options: dev, prod, restart, stop, status, health, logs,
                                           lint, typecheck, test, coverage, build, e2e
    fe-dev | client-dev           Start the frontend dev server
    fe-prod | client-prod         Start the frontend production server
    fe-restart | client-restart   Restart the frontend in its current mode
    fe-stop | client-stop         Stop the frontend process
    fe-status | client-status     Show frontend status
    fe-health | client-health     Check the frontend URL
    fe-logs | client-logs         Show the latest frontend log
    fe-lint | client-lint         Lint the frontend
    fe-typecheck                  Typecheck the frontend (next typegen + tsc)
    fe-test | client-test         Run frontend unit tests
    fe-coverage                   Run frontend unit tests with coverage
    fe-build | client-build       Build the frontend for production

  ${C_BOLD}Backend · NestJS (server/):${C_RESET}
    backend [option]              Open the backend console, or run one option
                                  options: dev, prod, restart, stop, status, health, logs,
                                           lint, typecheck, test, coverage, e2e, build
    be-dev | server-dev           Start the backend dev server
    be-prod | server-prod         Start the backend production server
    be-restart | server-restart   Restart the backend in its current mode
    be-stop | server-stop         Stop the backend process
    be-status | server-status     Show backend status
    be-health | server-health     Check the backend health endpoint
    be-logs | server-logs         Show the latest backend log
    be-lint | server-lint         Lint the backend
    be-typecheck                  Typecheck the backend
    be-test | server-test         Run backend unit tests
    be-coverage                   Run backend unit tests with coverage
    be-e2e                        Run backend E2E tests
    be-build | server-build       Build the backend for production

  ${C_BOLD}Full stack:${C_RESET}
    dev | start-dev               Start the frontend and backend dev servers
    prod | production             Start production servers (builds if needed)
    restart                       Restart both servers in their current modes
    stop                          Stop both managed servers
    status                        Show frontend and backend status
    health                        Check both the app and API URLs
    logs                          Show the latest frontend and backend logs
    deps                          Check installed dependencies and tooling
    install                       Install dependencies with Bun
    audit                         Scan dependencies for vulnerabilities
    test | unit                   Run all unit tests
    coverage                      Run all unit tests with coverage
    e2e                           Run Playwright E2E tests
    e2e-headed                    Run Playwright E2E tests with a visible browser
    e2e-ui                        Open the Playwright UI
    report                        Open or stop the Playwright HTML report server
    stop-report                   Stop the Playwright HTML report server
    lint                          Lint client and server
    typecheck                     Typecheck client and server
    build                         Build server and client for production
    check | full                  Lint, typecheck, coverage, build, and E2E
    clean                         Remove generated artifacts after confirmation
    doctor                        Show project diagnostics
    help                          Show this help

  ${C_BOLD}Environment:${C_RESET}
    PORT=3000                 Frontend port
    API_PORT=3001             Backend NestJS API port
    BASE_URL=http://...       Override the frontend health-check URL
    API_URL=http://...        Override the backend API URL
    CLIENT_ORIGIN=http://...  Override the backend CORS origin
    ZETAAXIS_DATA_DIR=...     Override backend file-backed data directory
    NO_COLOR=1                Disable ANSI colors
    NO_CLEAR=1                Do not clear the screen between menu redraws

  ${C_BOLD}Logs:${C_RESET}
    Task logs: .logs/
    Runtime state: .run/

EOF
}

# ---------------------------------------------------------------------------
# Interactive menu
# ---------------------------------------------------------------------------

menu_item() {
  local number="$1" label="$2" hint="${3:-}"
  printf '  %s%2s%s) %-32s %s%s%s\n' \
    "$C_CYAN" "$number" "$C_RESET" "$label" "$C_DIM" "$hint" "$C_RESET"
}

render_header() {
  if [[ -t 1 && -z "${NO_CLEAR:-}" ]]; then
    clear
  fi

  local branch bun_version node_version next_version
  branch="$(git branch --show-current 2>/dev/null || printf 'detached')"
  bun_version="$(bun --version 2>/dev/null || printf '?')"
  node_version="$(node --version 2>/dev/null | sed 's/^v//' || printf '?')"
  next_version="$(node -p "require('./client/package.json').dependencies.next" 2>/dev/null || printf '?')"

  printf '\n'
  box_top
  box_line "Branch: ${branch:-detached}   Bun: $bun_version   Node: $node_version   Next: $next_version"
  box_line "Frontend: ${PORT}  $(process_short_status frontend)"
  box_line "Backend:  ${API_PORT}  $(process_short_status backend)"
  box_bottom
}

render_frontend_menu() {
  render_header

  section "FRONTEND · Next.js (client/) · ${BASE_URL}"
  menu_item 1 "Start dev server" "next dev"
  menu_item 2 "Start production server" "next start · builds if needed"
  menu_item 3 "Restart frontend" "reuse current mode"
  menu_item 4 "Stop frontend" "managed or external process"
  menu_item 5 "Show status" "PID, mode and port"
  menu_item 6 "Health check" "GET ${BASE_URL}"
  menu_item 7 "Show logs" "latest frontend output"

  section "FRONTEND QUALITY"
  menu_item 8 "Lint" "eslint"
  menu_item 9 "Typecheck" "next typegen + tsc"
  menu_item 10 "Unit tests" "Vitest"
  menu_item 11 "Coverage" "Vitest + thresholds"
  menu_item 12 "Production build" "next build"

  section "E2E · PLAYWRIGHT"
  menu_item 13 "Run E2E tests" "starts both servers"
  menu_item 14 "Run E2E headed" "needs a display"
  menu_item 15 "Open E2E UI" "needs a display"
  menu_item 16 "Open / stop report" "Playwright HTML report"

  section "NAVIGATION"
  menu_item 0 "Back to main menu"

  printf '\n'
}

render_backend_menu() {
  render_header

  section "BACKEND · NestJS (server/) · ${API_URL}"
  menu_item 1 "Start dev server" "nest start --watch"
  menu_item 2 "Start production server" "bun dist/main.js · builds if needed"
  menu_item 3 "Restart backend" "reuse current mode"
  menu_item 4 "Stop backend" "managed or external process"
  menu_item 5 "Show status" "PID, mode and port"
  menu_item 6 "Health check" "GET ${API_URL}/health"
  menu_item 7 "Show logs" "latest backend output"

  section "BACKEND QUALITY"
  menu_item 8 "Lint" "oxlint --type-aware"
  menu_item 9 "Typecheck" "tsc --noEmit"
  menu_item 10 "Unit tests" "Vitest"
  menu_item 11 "Coverage" "Vitest + thresholds"
  menu_item 12 "E2E tests" "backend API tests"
  menu_item 13 "Production build" "nest build"

  section "NAVIGATION"
  menu_item 0 "Back to main menu"

  printf '\n'
}

render_menu() {
  render_header

  section "FRONTEND · Next.js (client/)"
  menu_item 1 "Open frontend console" "dev, prod, logs, tests, build"

  section "BACKEND · NestJS (server/)"
  menu_item 2 "Open backend console" "dev, prod, logs, tests, build"

  section "FULL STACK"
  menu_item 3 "Start dev servers" "Next :${PORT} + Nest :${API_PORT}"
  menu_item 4 "Start production servers" "build if needed, then client + API"
  menu_item 5 "Restart all servers" "reuse each current mode"
  menu_item 6 "Stop all servers" "frontend and backend"
  menu_item 7 "Health check" "GET app + API"
  menu_item 8 "Show logs" "frontend + backend"

  section "QUALITY & MAINTENANCE"
  menu_item 9 "Check dependencies" "Bun, Node, Playwright, tools"
  menu_item 10 "Install dependencies" "bun install"
  menu_item 11 "Audit dependencies" "bun pm scan"
  menu_item 12 "Run all unit tests" "client + server"
  menu_item 13 "Run all coverage" "client + server"
  menu_item 14 "Run E2E tests" "Playwright headless"
  menu_item 15 "Run E2E headed" "needs a display"
  menu_item 16 "Open E2E UI" "needs a display"
  menu_item 17 "Open / stop report" "Playwright HTML report"
  menu_item 18 "Lint all" "ESLint + oxlint"
  menu_item 19 "Typecheck all" "client + server tsc"
  menu_item 20 "Production build all" "server + client build"
  menu_item 21 "Run full check" "lint → types → tests → build → e2e"
  menu_item 22 "Clean generated artifacts" "asks for confirmation"
  menu_item 23 "Project diagnostics" "versions, status, next info"
  menu_item 24 "Help / direct commands" "usage and options"
  menu_item 0 "Exit"

  printf '\n'
}

interactive_task() {
  set +e
  "$@"
  pause
  set -e
  return 0
}

interactive_frontend_menu() {
  local choice
  trap 'printf "\n%sLeaving ZetaAxis Dev Console.%s\n" "$C_DIM" "$C_RESET"; exit 0' INT

  while true; do
    render_frontend_menu
    if ! read -r -p "$(printf '  %sSelect a frontend option:%s ' "$C_BOLD$C_CYAN" "$C_RESET")" choice; then
      printf '\n'
      exit 0
    fi

    case "$choice" in
      1) interactive_task start_frontend_dev ;;
      2) interactive_task start_frontend_prod ;;
      3) interactive_task restart_frontend ;;
      4) interactive_task stop_frontend ;;
      5) interactive_task status_frontend ;;
      6) interactive_task check_frontend_health ;;
      7) interactive_task show_frontend_logs ;;
      8) interactive_task run_frontend_lint ;;
      9) interactive_task run_frontend_typecheck ;;
      10) interactive_task run_frontend_unit ;;
      11) interactive_task run_frontend_coverage ;;
      12) interactive_task run_frontend_build ;;
      13) interactive_task run_e2e ;;
      14) interactive_task run_e2e_headed ;;
      15) interactive_task run_e2e_ui ;;
      16) interactive_task toggle_report ;;
      0|b|B|back|q|Q)
        return 0
        ;;
      *)
        warn "Unknown option: $choice"
        pause
        ;;
    esac
  done
}

interactive_backend_menu() {
  local choice
  trap 'printf "\n%sLeaving ZetaAxis Dev Console.%s\n" "$C_DIM" "$C_RESET"; exit 0' INT

  while true; do
    render_backend_menu
    if ! read -r -p "$(printf '  %sSelect a backend option:%s ' "$C_BOLD$C_CYAN" "$C_RESET")" choice; then
      printf '\n'
      exit 0
    fi

    case "$choice" in
      1) interactive_task start_backend_dev ;;
      2) interactive_task start_backend_prod ;;
      3) interactive_task restart_backend ;;
      4) interactive_task stop_backend ;;
      5) interactive_task status_backend ;;
      6) interactive_task check_backend_health ;;
      7) interactive_task show_backend_logs ;;
      8) interactive_task run_backend_lint ;;
      9) interactive_task run_backend_typecheck ;;
      10) interactive_task run_backend_unit ;;
      11) interactive_task run_backend_coverage ;;
      12) interactive_task run_backend_e2e ;;
      13) interactive_task run_backend_build ;;
      0|b|B|back|q|Q)
        return 0
        ;;
      *)
        warn "Unknown option: $choice"
        pause
        ;;
    esac
  done
}

interactive_menu() {
  local choice
  trap 'printf "\n%sLeaving ZetaAxis Dev Console.%s\n" "$C_DIM" "$C_RESET"; exit 0' INT

  while true; do
    render_menu
    if ! read -r -p "$(printf '  %sSelect an option:%s ' "$C_BOLD$C_CYAN" "$C_RESET")" choice; then
      printf '\n'
      exit 0
    fi

    case "$choice" in
      1) interactive_frontend_menu ;;
      2) interactive_backend_menu ;;
      3) interactive_task start_dev ;;
      4) interactive_task start_prod ;;
      5) interactive_task restart_stack ;;
      6) interactive_task stop_stack ;;
      7) interactive_task health_check ;;
      8) interactive_task show_stack_logs ;;
      9) interactive_task check_dependencies ;;
      10) interactive_task install_dependencies ;;
      11) interactive_task audit_dependencies ;;
      12) interactive_task run_unit ;;
      13) interactive_task run_coverage ;;
      14) interactive_task run_e2e ;;
      15) interactive_task run_e2e_headed ;;
      16) interactive_task run_e2e_ui ;;
      17) interactive_task toggle_report ;;
      18) interactive_task run_lint ;;
      19) interactive_task run_typecheck ;;
      20) interactive_task run_build ;;
      21) interactive_task run_full_check ;;
      22) interactive_task clean_artifacts ;;
      23) interactive_task show_diagnostics ;;
      24) interactive_task show_help ;;
      0|q|Q|exit)
        printf '\n  %sLeaving ZetaAxis Dev Console.%s\n\n' "$C_DIM" "$C_RESET"
        exit 0
        ;;
      *)
        warn "Unknown option: $choice"
        pause
        ;;
    esac
  done
}

# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------

direct() {
  local status=0
  set +e
  "$@"
  status=$?
  set -e
  exit "$status"
}

frontend_option() {
  local option="${1:-menu}"
  case "$option" in
    menu) interactive_frontend_menu ;;
    dev|start|start-dev) direct start_frontend_dev ;;
    prod|production|start-prod) direct start_frontend_prod ;;
    restart) direct restart_frontend ;;
    stop) direct stop_frontend ;;
    status) direct status_frontend ;;
    health) direct check_frontend_health ;;
    logs) direct show_frontend_logs ;;
    lint) direct run_frontend_lint ;;
    typecheck|types) direct run_frontend_typecheck ;;
    test|unit) direct run_frontend_unit ;;
    coverage) direct run_frontend_coverage ;;
    build) direct run_frontend_build ;;
    e2e) direct run_e2e ;;
    e2e-headed) direct run_e2e_headed ;;
    e2e-ui) direct run_e2e_ui ;;
    report) direct toggle_report ;;
    stop-report) direct stop_report ;;
    help|-h|--help) direct show_help ;;
    *)
      error "Unknown frontend option: $option"
      info "Run './scripts/zetaaxis.sh help' for usage."
      exit 1
      ;;
  esac
}

backend_option() {
  local option="${1:-menu}"
  case "$option" in
    menu) interactive_backend_menu ;;
    dev|start|start-dev) direct start_backend_dev ;;
    prod|production|start-prod) direct start_backend_prod ;;
    restart) direct restart_backend ;;
    stop) direct stop_backend ;;
    status) direct status_backend ;;
    health) direct check_backend_health ;;
    logs) direct show_backend_logs ;;
    lint) direct run_backend_lint ;;
    typecheck|types) direct run_backend_typecheck ;;
    test|unit) direct run_backend_unit ;;
    coverage) direct run_backend_coverage ;;
    e2e) direct run_backend_e2e ;;
    build) direct run_backend_build ;;
    help|-h|--help) direct show_help ;;
    *)
      error "Unknown backend option: $option"
      info "Run './scripts/zetaaxis.sh help' for usage."
      exit 1
      ;;
  esac
}

case "${1:-menu}" in
  menu) interactive_menu ;;
  frontend|client|fe) frontend_option "${2:-menu}" ;;
  backend|server|be) backend_option "${2:-menu}" ;;

  fe-dev|frontend-dev|client-dev|dev:frontend|dev:client) direct start_frontend_dev ;;
  fe-prod|frontend-prod|client-prod|prod:frontend|prod:client) direct start_frontend_prod ;;
  fe-restart|frontend-restart|client-restart|restart:frontend|restart:client) direct restart_frontend ;;
  fe-stop|frontend-stop|client-stop|stop:frontend|stop:client) direct stop_frontend ;;
  fe-status|frontend-status|client-status|status:frontend|status:client) direct status_frontend ;;
  fe-health|frontend-health|client-health|health:frontend|health:client) direct check_frontend_health ;;
  fe-logs|frontend-logs|client-logs|logs:frontend|logs:client) direct show_frontend_logs ;;
  fe-lint|frontend-lint|client-lint|lint:frontend|lint:client) direct run_frontend_lint ;;
  fe-typecheck|frontend-typecheck|client-typecheck|typecheck:frontend|typecheck:client) direct run_frontend_typecheck ;;
  fe-test|frontend-test|client-test|test:frontend|test:client) direct run_frontend_unit ;;
  fe-coverage|frontend-coverage|client-coverage|coverage:frontend|coverage:client) direct run_frontend_coverage ;;
  fe-build|frontend-build|client-build|build:frontend|build:client) direct run_frontend_build ;;
  fe-e2e|frontend-e2e|client-e2e|e2e:frontend|e2e:client) direct run_e2e ;;

  be-dev|backend-dev|server-dev|dev:backend|dev:server) direct start_backend_dev ;;
  be-prod|backend-prod|server-prod|prod:backend|prod:server) direct start_backend_prod ;;
  be-restart|backend-restart|server-restart|restart:backend|restart:server) direct restart_backend ;;
  be-stop|backend-stop|server-stop|stop:backend|stop:server) direct stop_backend ;;
  be-status|backend-status|server-status|status:backend|status:server) direct status_backend ;;
  be-health|backend-health|server-health|health:backend|health:server) direct check_backend_health ;;
  be-logs|backend-logs|server-logs|logs:backend|logs:server) direct show_backend_logs ;;
  be-lint|backend-lint|server-lint|lint:backend|lint:server) direct run_backend_lint ;;
  be-typecheck|backend-typecheck|server-typecheck|typecheck:backend|typecheck:server) direct run_backend_typecheck ;;
  be-test|backend-test|server-test|test:backend|test:server) direct run_backend_unit ;;
  be-coverage|backend-coverage|server-coverage|coverage:backend|coverage:server) direct run_backend_coverage ;;
  be-e2e|backend-e2e|server-e2e|e2e:backend|e2e:server) direct run_backend_e2e ;;
  be-build|backend-build|server-build|build:backend|build:server) direct run_backend_build ;;

  dev|start|start-dev|dev:all|start:all) direct start_dev ;;
  prod|production|start-prod|prod:all|start:production) direct start_prod ;;
  restart|restart-all|restart:all) direct restart_stack ;;
  stop|stop-all|stop:all) direct stop_stack ;;
  status|status-all|status:all) direct status_all ;;
  health|health-all|health:all) direct health_check ;;
  logs|logs-all|logs:all) direct show_stack_logs ;;
  deps|dependencies) direct check_dependencies ;;
  install) direct install_dependencies ;;
  audit) direct audit_dependencies ;;
  test|unit|test:all) direct run_unit ;;
  coverage|coverage:all) direct run_coverage ;;
  e2e|test:e2e) direct run_e2e ;;
  e2e-headed) direct run_e2e_headed ;;
  e2e-ui) direct run_e2e_ui ;;
  report) direct toggle_report ;;
  stop-report) direct stop_report ;;
  lint|lint:all) direct run_lint ;;
  typecheck|types|typecheck:all) direct run_typecheck ;;
  build|build:all) direct run_build ;;
  check|full) direct run_full_check ;;
  clean) direct clean_artifacts ;;
  doctor|info|diagnostics) direct show_diagnostics ;;
  help|-h|--help) show_help ;;
  *)
    error "Unknown command: $1"
    printf '\n'
    show_help
    exit 1
    ;;
esac

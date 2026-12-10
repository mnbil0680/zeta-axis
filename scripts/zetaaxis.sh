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
BASE_URL="${BASE_URL:-http://localhost:${PORT}}"
LOG_DIR="$ROOT_DIR/.logs"
RUN_DIR="$ROOT_DIR/.run"
PID_FILE="$RUN_DIR/server.pid"
MODE_FILE="$RUN_DIR/server.mode"
SERVER_LOG_FILE="$RUN_DIR/server.log"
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
# Server helpers
# ---------------------------------------------------------------------------

port_pid() {
  local pid=''

  if command -v lsof >/dev/null 2>&1; then
    pid="$(lsof -nP -iTCP:"$PORT" -sTCP:LISTEN -t 2>/dev/null | head -n 1 || true)"
  fi

  if [[ -z "$pid" ]] && command -v fuser >/dev/null 2>&1; then
    pid="$(fuser -n tcp "$PORT" 2>/dev/null | tr -s ' ' '\n' | grep -E '^[0-9]+$' | head -n 1 || true)"
  fi

  if [[ -z "$pid" ]] && command -v ss >/dev/null 2>&1; then
    pid="$(ss -ltnp "sport = :$PORT" 2>/dev/null | sed -n 's/.*pid=\([0-9][0-9]*\).*/\1/p' | head -n 1 || true)"
  fi

  [[ -n "$pid" ]] && printf '%s' "$pid"
}

managed_pid() {
  local pid=''
  if [[ -s "$PID_FILE" ]]; then
    pid="$(<"$PID_FILE")"
    if [[ "$pid" =~ ^[0-9]+$ ]] && kill -0 "$pid" 2>/dev/null; then
      printf '%s' "$pid"
      return 0
    fi
    rm -f "$PID_FILE"
  fi
  return 1
}

server_mode() {
  if [[ -s "$MODE_FILE" ]]; then
    cat "$MODE_FILE"
  else
    printf 'unknown'
  fi
}

server_status_plain() {
  local pid
  if pid="$(managed_pid)"; then
    printf 'running · %s · PID %s · %s' "$(server_mode)" "$pid" "$BASE_URL"
  elif pid="$(port_pid)"; then
    printf 'running · external · PID %s · %s' "$pid" "$BASE_URL"
  else
    printf 'stopped · port %s' "$PORT"
  fi
}

server_status_colored() {
  local pid
  if pid="$(managed_pid)"; then
    printf '%s●%s running · %s · PID %s · %s' \
      "$C_GREEN" "$C_RESET" "$(server_mode)" "$pid" "$BASE_URL"
  elif pid="$(port_pid)"; then
    printf '%s●%s running · external · PID %s · %s' \
      "$C_YELLOW" "$C_RESET" "$pid" "$BASE_URL"
  else
    printf '%s○%s stopped · port %s' "$C_DIM" "$C_RESET" "$PORT"
  fi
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

start_server() {
  local mode="$1" command="$2" pid log
  local existing

  if pid="$(managed_pid)"; then
    warn "A managed $(server_mode) server is already running (PID $pid)."
    return 1
  fi

  if pid="$(port_pid)"; then
    warn "Port $PORT is already used by an unmanaged process (PID $pid)."
    warn "Stop it first, or run with a different PORT."
    return 1
  fi

  log="$LOG_DIR/server-${mode}-$(timestamp).log"
  info "Starting $mode server on $BASE_URL"
  printf '  %slog: %s%s\n' "$C_DIM" "$(display_path "$log")" "$C_RESET"

  if command -v setsid >/dev/null 2>&1; then
    setsid bash -lc "exec $command" >>"$log" 2>&1 &
  else
    bash -lc "exec $command" >>"$log" 2>&1 &
  fi
  pid=$!

  printf '%s\n' "$pid" >"$PID_FILE"
  printf '%s\n' "$mode" >"$MODE_FILE"
  printf '%s\n' "$log" >"$SERVER_LOG_FILE"

  printf '  %sWaiting for the server to respond…%s\n' "$C_DIM" "$C_RESET"
  if wait_for_url "$BASE_URL" 60; then
    success "Server ready: $BASE_URL"
    success "Mode: $mode · PID: $pid"
    return 0
  fi

  error "The server did not respond within 60 seconds."
  if [[ -s "$log" ]]; then
    printf '\n  %sLast 25 log lines:%s\n' "$C_DIM" "$C_RESET"
    tail -n 25 "$log" | sed 's/^/    /'
  fi

  kill -TERM -- "-$pid" 2>/dev/null || kill -TERM "$pid" 2>/dev/null || true
  rm -f "$PID_FILE" "$MODE_FILE"
  return 1
}

start_dev() {
  start_server "development" "bun run dev"
}

start_prod() {
  if [[ ! -f "$ROOT_DIR/.next/BUILD_ID" ]]; then
    warn "No production build found in .next/."
    if confirm "Run a production build now?" Y; then
      run_task "Production build" bun run build || return $?
    else
      return 1
    fi
  fi

  start_server "production" "bun run start"
}

stop_server() {
  local pid
  local stopped=0

  if pid="$(managed_pid)"; then
    info "Stopping managed $(server_mode) server (PID $pid)…"
    kill -TERM -- "-$pid" 2>/dev/null || kill -TERM "$pid" 2>/dev/null || true
    stopped=1
  elif pid="$(port_pid)"; then
    warn "Port $PORT is owned by an unmanaged process (PID $pid)."
    if confirm "Stop that process?" N; then
      kill -TERM "$pid" 2>/dev/null || true
      stopped=1
    else
      info "Left the external process running."
      return 1
    fi
  else
    info "No server is running on port $PORT."
    rm -f "$PID_FILE" "$MODE_FILE"
    return 0
  fi

  if ((stopped == 1)); then
    local i
    for ((i = 0; i < 20; i++)); do
      if ! kill -0 "$pid" 2>/dev/null; then
        break
      fi
      sleep 0.25
    done

    if kill -0 "$pid" 2>/dev/null; then
      warn "Server did not stop gracefully; forcing it to exit."
      kill -KILL -- "-$pid" 2>/dev/null || kill -KILL "$pid" 2>/dev/null || true
    fi

    rm -f "$PID_FILE" "$MODE_FILE"
    success "Server stopped."
  fi

  return 0
}

restart_server() {
  local mode="development"
  if [[ -s "$MODE_FILE" ]]; then
    mode="$(<"$MODE_FILE")"
  fi

  if managed_pid >/dev/null; then
    stop_server || return $?
    sleep 1
  else
    mode="development"
  fi

  if [[ "$mode" == "production" ]]; then
    start_prod
  else
    start_dev
  fi
}

health_check() {
  local code time_total
  code="$(curl -sS -o /dev/null -w '%{http_code}' --max-time 5 "$BASE_URL" 2>/dev/null || true)"
  time_total="$(curl -sS -o /dev/null -w '%{time_total}' --max-time 5 "$BASE_URL" 2>/dev/null || true)"

  if [[ "$code" == 2* || "$code" == 3* ]]; then
    success "HTTP $code · ${time_total}s · $BASE_URL"
    return 0
  fi

  if [[ "$code" == "000" || -z "$code" ]]; then
    error "No response from $BASE_URL"
  else
    error "HTTP $code from $BASE_URL"
  fi
  return 1
}

show_server_logs() {
  local log=''
  if [[ -s "$SERVER_LOG_FILE" ]]; then
    log="$(<"$SERVER_LOG_FILE")"
  else
    log="$(find "$LOG_DIR" -maxdepth 1 -type f -name 'server-*.log' -printf '%T@ %p\n' 2>/dev/null \
      | sort -nr | head -n 1 | cut -d' ' -f2- || true)"
  fi

  if [[ -z "$log" || ! -f "$log" ]]; then
    info "No server log found yet."
    return 0
  fi

  printf '  %sLog: %s%s\n\n' "$C_DIM" "$(display_path "$log")" "$C_RESET"
  if [[ -t 1 ]] && command -v less >/dev/null 2>&1; then
    less -R +G "$log" || true
  else
    tail -n 200 "$log"
  fi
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
  if [[ ! -f "$ROOT_DIR/playwright-report/index.html" ]]; then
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
    setsid bash -lc "exec bunx playwright show-report --host 127.0.0.1 --port 9323" \
      >>"$REPORT_LOG_FILE" 2>&1 &
  else
    bash -lc "exec bunx playwright show-report --host 127.0.0.1 --port 9323" \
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

port_pid_by_number() {
  local target_port="$1" pid=''
  if command -v lsof >/dev/null 2>&1; then
    pid="$(lsof -nP -iTCP:"$target_port" -sTCP:LISTEN -t 2>/dev/null | head -n 1 || true)"
  elif command -v fuser >/dev/null 2>&1; then
    pid="$(fuser -n tcp "$target_port" 2>/dev/null | tr -s ' ' '\n' | grep -E '^[0-9]+$' | head -n 1 || true)"
  else
    pid="$(ss -ltnp "sport = :$target_port" 2>/dev/null | sed -n 's/.*pid=\([0-9][0-9]*\).*/\1/p' | head -n 1 || true)"
  fi
  [[ -n "$pid" ]] && printf '%s' "$pid"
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
    next_version="$(node -p "require('./package.json').dependencies.next" 2>/dev/null || printf 'unknown')"
    dependency_row "package.json" ok "next ${next_version}"
  else
    dependency_row "package.json" fail "missing"
    failed=1
  fi

  if [[ -d "$ROOT_DIR/node_modules" ]]; then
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

e2e_preflight() {
  local pid
  if pid="$(managed_pid)"; then
    warn "A $(server_mode) server is running (PID $pid)."
    warn "Playwright will reuse it; stop it if you want isolated test data."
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
  run_task "Typecheck" bunx tsc --noEmit
}

run_build() {
  run_task "Production build" bun run build
}

run_full_check() {
  local failed=0

  run_task "Lint" bun run lint || failed=1
  if ((failed == 0)); then
    run_task "Typecheck" bunx tsc --noEmit || failed=1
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
  info "  .next  coverage  playwright-report  test-results  blob-report  .data/e2e"
  if ! confirm "Continue with cleanup?" N; then
    info "Cleanup cancelled."
    return 1
  fi

  local paths=(
    "$ROOT_DIR/.next"
    "$ROOT_DIR/coverage"
    "$ROOT_DIR/playwright-report"
    "$ROOT_DIR/test-results"
    "$ROOT_DIR/blob-report"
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
  next_version="$(node -p "require('./package.json').dependencies.next" 2>/dev/null || printf 'unknown')"

  printf '\n  %sProject diagnostics%s\n' "$C_BOLD$C_CYAN" "$C_RESET"
  hr
  printf '  %-20s %s\n' "Project" "$(basename "$ROOT_DIR")"
  printf '  %-20s %s\n' "Root" "$ROOT_DIR"
  printf '  %-20s %s\n' "Branch" "${branch:-detached}"
  printf '  %-20s %s\n' "Bun" "$bun_version"
  printf '  %-20s %s\n' "Node" "$node_version"
  printf '  %-20s %s\n' "Next" "$next_version"
  printf '  %-20s %s\n' "App URL" "$BASE_URL"
  printf '  %-20s %s\n' "Server" "$(server_status_plain)"
  if pid="$(report_pid)"; then
    printf '  %-20s %s\n' "Playwright report" "running (PID $pid) · http://127.0.0.1:9323"
  else
    printf '  %-20s %s\n' "Playwright report" "stopped"
  fi
  printf '  %-20s %s\n' "Logs" "$(display_path "$LOG_DIR")"
  hr

  if command -v bun >/dev/null 2>&1; then
    printf '\n  %sNext environment:%s\n' "$C_DIM" "$C_RESET"
    bunx next info 2>/dev/null | sed 's/^/    /' || true
  fi
}

show_help() {
  cat <<EOF

  ${C_BOLD}ZetaAxis Dev Console${C_RESET}

  ${C_BOLD}Interactive menu:${C_RESET}
    ./scripts/zetaaxis.sh

  ${C_BOLD}Direct commands:${C_RESET}
    dev              Start the Next.js development server
    prod             Start the production server (builds if needed)
    restart          Restart the managed server in its current mode
    stop             Stop the managed server, or a process on port ${PORT}
    status           Show server status
    health           Check the app URL
    logs             Show the latest server log
    deps             Check installed dependencies and tooling
    install          Install dependencies with Bun
    audit            Scan dependencies for vulnerabilities
    test             Run unit tests
    coverage         Run unit tests with coverage
    e2e              Run Playwright E2E tests
    e2e-headed       Run Playwright E2E tests with a visible browser
    e2e-ui           Open the Playwright UI
    report           Open or stop the Playwright HTML report server
    stop-report      Stop the Playwright HTML report server
    lint             Run ESLint
    typecheck        Run TypeScript without emitting
    build            Run a production build
    check            Lint, typecheck, coverage, build, and E2E
    clean            Remove generated artifacts after confirmation
    doctor           Show project diagnostics
    help             Show this help

  ${C_BOLD}Environment:${C_RESET}
    PORT=3000                 App port
    BASE_URL=http://...       Override the health-check URL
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

render_menu() {
  if [[ -t 1 && -z "${NO_CLEAR:-}" ]]; then
    clear
  fi

  local branch bun_version node_version next_version
  branch="$(git branch --show-current 2>/dev/null || printf 'detached')"
  bun_version="$(bun --version 2>/dev/null || printf '?')"
  node_version="$(node --version 2>/dev/null | sed 's/^v//' || printf '?')"
  next_version="$(node -p "require('./package.json').dependencies.next" 2>/dev/null || printf '?')"

  printf '\n'
  box_top
  box_line "Branch: ${branch:-detached}   Bun: $bun_version   Node: $node_version   Next: $next_version"
  box_line "Server: $(server_status_plain)"
  box_bottom

  section "SERVER"
  menu_item 1 "Start dev server" "Next dev on :${PORT}"
  menu_item 2 "Start production server" "build if needed, then next start"
  menu_item 3 "Restart server" "reuse the current server mode"
  menu_item 4 "Stop server" "managed or external process"
  menu_item 5 "Health check" "GET ${BASE_URL}"
  menu_item 6 "Show server logs" "latest server output"

  section "QUALITY"
  menu_item 7 "Check dependencies" "Bun, Node, Playwright, tools"
  menu_item 8 "Install dependencies" "bun install"
  menu_item 9 "Audit dependencies" "bun pm scan"
  menu_item 10 "Run unit tests" "Vitest"
  menu_item 11 "Run coverage" "Vitest + thresholds"
  menu_item 12 "Run E2E tests" "Playwright headless"
  menu_item 13 "Run E2E headed" "needs a display"
  menu_item 14 "Open E2E UI" "needs a display"
  menu_item 15 "Open / stop report" "Playwright HTML report"
  menu_item 16 "Lint" "eslint"
  menu_item 17 "Typecheck" "tsc --noEmit"
  menu_item 18 "Production build" "next build"
  menu_item 19 "Run full check" "lint → types → tests → build → e2e"

  section "MAINTENANCE"
  menu_item 20 "Clean generated artifacts" "asks for confirmation"
  menu_item 21 "Project diagnostics" "versions, status, next info"
  menu_item 22 "Help / direct commands" "usage and options"
  menu_item 0 "Exit"

  printf '\n'
}

interactive_task() {
  local status=0
  set +e
  "$@"
  status=$?
  set -e
  pause
  return "$status"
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
      1) interactive_task start_dev ;;
      2) interactive_task start_prod ;;
      3) interactive_task restart_server ;;
      4) interactive_task stop_server ;;
      5) interactive_task health_check ;;
      6) interactive_task show_server_logs ;;
      7) interactive_task check_dependencies ;;
      8) interactive_task install_dependencies ;;
      9) interactive_task audit_dependencies ;;
      10) interactive_task run_unit ;;
      11) interactive_task run_coverage ;;
      12) interactive_task run_e2e ;;
      13) interactive_task run_e2e_headed ;;
      14) interactive_task run_e2e_ui ;;
      15) interactive_task toggle_report ;;
      16) interactive_task run_lint ;;
      17) interactive_task run_typecheck ;;
      18) interactive_task run_build ;;
      19) interactive_task run_full_check ;;
      20) interactive_task clean_artifacts ;;
      21) interactive_task show_diagnostics ;;
      22) interactive_task show_help ;;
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

case "${1:-menu}" in
  menu) interactive_menu ;;
  dev|start-dev) direct start_dev ;;
  prod|start-prod|production) direct start_prod ;;
  restart) direct restart_server ;;
  stop) direct stop_server ;;
  status)
    printf '  Server: '
    server_status_colored
    printf '\n'
    ;;
  health) direct health_check ;;
  logs) direct show_server_logs ;;
  deps|dependencies) direct check_dependencies ;;
  install) direct install_dependencies ;;
  audit) direct audit_dependencies ;;
  test|unit) direct run_unit ;;
  coverage) direct run_coverage ;;
  e2e|test:e2e) direct run_e2e ;;
  e2e-headed) direct run_e2e_headed ;;
  e2e-ui) direct run_e2e_ui ;;
  report) direct toggle_report ;;
  stop-report) direct stop_report ;;
  lint) direct run_lint ;;
  typecheck|types) direct run_typecheck ;;
  build) direct run_build ;;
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

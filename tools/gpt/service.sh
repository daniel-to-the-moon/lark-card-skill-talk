#!/bin/bash
set -euo pipefail
umask 077

label=com.danielsheng.lark-card-skill-talk.gpt
domain="gui/$(id -u)"
target="$domain/$label"
root="${HOME:?}/.local/share/lark-card-skill-talk-gpt"
agents="$HOME/Library/LaunchAgents"
plist="$agents/$label.plist"
log="$root/worker.log"
worker_path="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin"

loaded() { /bin/launchctl print "$target" >/dev/null 2>&1; }
stop_job() {
  if loaded; then /bin/launchctl bootout "$target"; fi
}

case "${1:-}" in
  install)
    src=$(cd "$(dirname "$0")" && pwd -P)
    PATH="$worker_path" command -v node >/dev/null || { echo 'Cannot find node on the service PATH' >&2; exit 1; }
    for path in "$root" "$root/app" "$log" "$plist"; do
      if [[ -L "$path" ]]; then echo "Refusing symlink $path" >&2; exit 1; fi
    done
    mkdir -p "$agents" "$root/app"
    chmod 700 "$root" "$root/app"
    touch "$log"
    chmod 600 "$log"

    # Stage only the reviewed local modules. Leave all worker state in place.
    stage=$(mktemp -d "$root/.install.XXXXXX")
    trap 'rm -rf "$stage"' EXIT
    for name in worker policy model; do
      install -m 600 "$src/$name.mjs" "$stage/$name.mjs"
    done

    # launchd coalesces interval triggers while the previous tick is running.
    job="$stage/$label.plist"
    /usr/bin/plutil -create xml1 "$job"
    add_key() { /usr/bin/plutil -insert "$@" "$job"; }
    add_key Label -string "$label"
    add_key WorkingDirectory -string "$root"
    add_key EnvironmentVariables -dictionary
    add_key EnvironmentVariables.PATH -string "$worker_path"
    add_key ProgramArguments -json '["/usr/bin/env","node","app/worker.mjs","tick"]'
    add_key RunAtLoad -bool YES
    add_key StartInterval -integer 300
    add_key Umask -integer 63
    add_key StandardOutPath -string "$log"
    add_key StandardErrorPath -string "$log"
    /usr/bin/plutil -lint "$job"

    stop_job
    for name in worker policy model; do
      mv -f "$stage/$name.mjs" "$root/app/$name.mjs"
    done
    install -m 600 "$job" "$plist"
    /bin/launchctl bootstrap "$domain" "$plist"
    echo "Installed $label. Log at $log"
    ;;
  status)
    if loaded; then
      echo "$label is loaded. Log at $log"
      /bin/launchctl print "$target" | /usr/bin/awk '/^[[:space:]]*(state|runs|last exit code|run interval|pid) = /'
    else
      echo "$label is not loaded"
      exit 1
    fi
    ;;
  uninstall)
    stop_job
    rm -f "$plist"
    echo "Uninstalled $label. Preserved worker files, state and logs in $root"
    ;;
  *)
    echo "Usage: bash $0 install|status|uninstall" >&2
    exit 2
    ;;
esac

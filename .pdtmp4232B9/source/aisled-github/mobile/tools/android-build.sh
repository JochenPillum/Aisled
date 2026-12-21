#!/usr/bin/env bash
# Runs a Gradle task for the Android app (e.g. :app:assembleDebug) with a
# JDK + Android SDK that are fetched once into a cache OUTSIDE the project
# (${AISLED_TOOLS_DIR:-~/.cache/freecode-deps}). On a machine that already has
# Android Studio, JAVA_HOME and ANDROID_HOME are used as they are and nothing
# is downloaded.
#
#   tools/android-build.sh :app:assembleDebug
#   tools/android-build.sh :app:bundleRelease -PaisledVersionCode=2 -PaisledVersionName=1.1
#
# Used by `bun run apk`, `apk:release` and `aab:release` in mobile/package.json.
set -euo pipefail

here="$(cd "$(dirname "$0")" && pwd)"
mobile="$(cd "$here/.." && pwd)"
android="$mobile/android"
tools="${AISLED_TOOLS_DIR:-$HOME/.cache/freecode-deps}"

# Pinned versions — must match android/variables.gradle + the Gradle wrapper.
# Capacitor 9's plugin modules ask Gradle for a Java 21 toolchain, so the build
# runs on JDK 21.
JDK_URL="https://api.adoptium.net/v3/binary/latest/21/ga/linux/x64/jdk/hotspot/normal/eclipse"
PLATFORM_URL="https://dl.google.com/android/repository/platform-37.0_r02.zip"
BUILD_TOOLS_URL="https://dl.google.com/android/repository/build-tools_r37_linux.zip"
ANDROID_PLATFORM="android-37.0"
ANDROID_BUILD_TOOLS="37.0.0"

fetch() { # url dest
  echo "  fetching $1" >&2
  curl -fsSL --retry 3 -o "$2.tmp" "$1"
  mv "$2.tmp" "$2"
}

ensure_linux_toolchain() {
  local jdk="$tools/jdk21" sdk="$tools/android-sdk" dl="$tools/dl"
  mkdir -p "$dl" "$sdk/platforms" "$sdk/build-tools/$ANDROID_BUILD_TOOLS" "$sdk/licenses"

  if [ ! -x "$jdk/bin/java" ]; then
    echo "JDK 21 not found in $jdk — downloading (one time)." >&2
    [ -f "$dl/jdk21.tar.gz" ] || fetch "$JDK_URL" "$dl/jdk21.tar.gz"
    mkdir -p "$jdk"
    tar -xzf "$dl/jdk21.tar.gz" -C "$jdk" --strip-components=1
    rm -f "$dl/jdk21.tar.gz"
  fi

  if [ ! -f "$sdk/platforms/$ANDROID_PLATFORM/android.jar" ]; then
    echo "Android platform $ANDROID_PLATFORM not found — downloading (one time)." >&2
    [ -f "$dl/platform.zip" ] || fetch "$PLATFORM_URL" "$dl/platform.zip"
    unzip -q -o "$dl/platform.zip" -d "$sdk/platforms"
    rm -f "$dl/platform.zip"
  fi

  if [ ! -x "$sdk/build-tools/$ANDROID_BUILD_TOOLS/aapt2" ]; then
    echo "Android build-tools $ANDROID_BUILD_TOOLS not found — downloading (one time)." >&2
    [ -f "$dl/build-tools.zip" ] || fetch "$BUILD_TOOLS_URL" "$dl/build-tools.zip"
    local tmp; tmp="$(mktemp -d)"
    unzip -q -o "$dl/build-tools.zip" -d "$tmp"
    cp -a "$tmp"/android-*/. "$sdk/build-tools/$ANDROID_BUILD_TOOLS/"
    rm -rf "$tmp" "$dl/build-tools.zip"
  fi

  # The SDK licence hash that Gradle checks before using the platform/build-tools.
  if [ ! -f "$sdk/licenses/android-sdk-license" ]; then
    printf '\n24333f8a63b6825ea9c5514f83c2829b004d1fee\nd56f5187479451eabf01fb78af6dfcb131a6481e\n' > "$sdk/licenses/android-sdk-license"
  fi

  export JAVA_HOME="$jdk"
  export ANDROID_HOME="$sdk"
  export PATH="$jdk/bin:$sdk/build-tools/$ANDROID_BUILD_TOOLS:$PATH"
}

if [ "$(uname)" = "Linux" ]; then
  # In the Freecode Linux workspace IPv4 egress is blocked but IPv6 works;
  # Java prefers IPv4, so tell it to use IPv6 when there is no IPv4 default route.
  if [ -r /proc/net/route ] && ! awk 'NR>1 && $2=="00000000" {found=1} END{exit !found}' /proc/net/route; then
    export JAVA_TOOL_OPTIONS="${JAVA_TOOL_OPTIONS:-} -Djava.net.preferIPv6Addresses=true"
  fi
  if [ -z "${ANDROID_HOME:-}" ] || [ ! -x "${JAVA_HOME:-}/bin/java" ]; then
    ensure_linux_toolchain
  elif [ -x "$tools/jdk21/bin/java" ]; then
    # The cached JDK 21 is the one Capacitor's plugin modules expect; prefer it
    # over an ambient JDK of another version (e.g. 25).
    export JAVA_HOME="$tools/jdk21"
  fi
fi

if [ -z "${ANDROID_HOME:-}" ]; then
  echo "ANDROID_HOME is not set. Install Android Studio (or the Android SDK), or run this on Linux to let the script fetch a private toolchain." >&2
  exit 1
fi

cd "$android"
exec ./gradlew --no-daemon --console=plain "$@"

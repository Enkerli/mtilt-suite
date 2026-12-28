#!/bin/bash
# Copies DPF's builds (bin/) to OUT under the name musickers see, "ProgGenie.*" (until 2026-12-28 the JUCE
# build's "Progression Studio.*", which enkerli-juce's installers now take away as a retired name). make writes
# ProgressionStudio.* (DPF's NAME, kept so nothing else moves); the Mac build (apple/) is named ProgGenie already. Used by .github/workflows/proggenie-dpf.yml for Linux and Windows.
#
#   ./stage.sh OUT            (from plugins/proggenie-dpf, after make)
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")"
OUT="${1:?usage: stage.sh OUT}"
OLD=ProgressionStudio NEW="ProgGenie"
rm -rf "$OUT"; mkdir -p "$OUT"

# The app (Linux: the JACK program; Windows: the .exe), with its page beside it.
for app in "bin/$OLD" "bin/$OLD.exe"; do
  [ -f "$app" ] || continue
  cp -a "$app" "$OUT/$NEW${app#bin/$OLD}"
  [ -d bin/resources ] && cp -a bin/resources "$OUT/"
done

# LV2: the folder only; its manifest names the binary inside, which keeps its name.
[ -d "bin/$OLD.lv2" ] && cp -a "bin/$OLD.lv2" "$OUT/$NEW.lv2"

# VST3: the folder and its binary (VST3 wants the two to match).
if [ -d "bin/$OLD.vst3" ]; then
  cp -a "bin/$OLD.vst3" "$OUT/$NEW.vst3"
  for f in "$OUT/$NEW.vst3"/Contents/*/"$OLD".*; do
    [ -e "$f" ] && mv "$f" "$(dirname "$f")/$NEW.${f##*.}"
  done
fi

# CLAP: DPF's folder (the .clap and its resources), and the .clap in it.
if [ -d "bin/$OLD.clap" ]; then
  cp -a "bin/$OLD.clap" "$OUT/$NEW.clap"
  [ -f "$OUT/$NEW.clap/$OLD.clap" ] && mv "$OUT/$NEW.clap/$OLD.clap" "$OUT/$NEW.clap/$NEW.clap"
fi

find "$OUT" -maxdepth 4 | sort

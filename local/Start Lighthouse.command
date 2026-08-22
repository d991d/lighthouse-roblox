#!/bin/bash
# Double-click this to start Lighthouse.
cd "$(dirname "$0")"
exec python3 lighthouse-server.py

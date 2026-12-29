#!/bin/sh
set -e
cd "$(dirname "$0")/.."
out=$(mktemp -d)
javac -nowarn -d "$out" src/com/skypad/app/Aim.java test/AimTest.java
java -cp "$out" AimTest

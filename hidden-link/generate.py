#!/usr/bin/env python3
"""Generate deterministic Hidden Link word-search playtest puzzles."""

from __future__ import annotations

import argparse
import json
import random
from pathlib import Path


ROOT = Path(__file__).resolve().parent
VOCAB_PATH = ROOT.parent / "letter-economy" / "data" / "enable1.txt"
SIZE = 6
WORD_LENGTH = 5
FILLER = "eeeeeeeeaaaaaaaaiiiiiiiiooooooonnnnnnrrrrrrttttttllllsssssuuuuddddgggbbccmmppffhhvvwwyykjxqz"
DIRECTIONS = [
    (-1, -1), (-1, 0), (-1, 1),
    (0, -1),           (0, 1),
    (1, -1),  (1, 0),  (1, 1),
]

PUZZLES = [
    {
        "name": "Playtest 01",
        "words": ["TIGER", "ZEBRA", "SKUNK", "OKAPI", "HYENA"],
        "theme": "Animals that can have stripes",
        "themeHint": "Think about how these animals can look.",
        "answers": ["animals with stripes", "striped animals", "animals that have stripes", "animals that can have stripes"],
    },
    {
        "name": "Playtest 02",
        "words": ["SALSA", "TANGO", "WALTZ", "POLKA", "RUMBA"],
        "theme": "Types of dance",
        "themeHint": "These words can all get you moving.",
        "answers": ["dances", "dance", "types of dance", "dance styles", "styles of dance"],
    },
    {
        "name": "Playtest 03",
        "words": ["BLACK", "CHESS", "SCORE", "SKATE", "SOUND"],
        "theme": "Words that can come before “board”",
        "themeHint": "The same word can follow every answer.",
        "answers": ["before board", "words before board", "they come before board", "can come before board", "board"],
    },
    {
        "name": "Playtest 04",
        "words": ["CUMIN", "THYME", "BASIL", "ANISE", "CLOVE"],
        "theme": "Herbs and spices",
        "themeHint": "You might reach for these while cooking.",
        "answers": ["herbs and spices", "spices and herbs", "spices", "seasonings", "cooking spices"],
    },
    {
        "name": "Playtest 05",
        "words": ["PIANO", "CELLO", "FLUTE", "VIOLA", "SITAR"],
        "theme": "Musical instruments",
        "themeHint": "Each one makes music.",
        "answers": ["musical instruments", "instruments", "music instruments"],
    },
    {
        "name": "Playtest 06",
        "words": ["OCEAN", "RIVER", "CREEK", "CANAL", "INLET"],
        "theme": "Bodies and channels of water",
        "themeHint": "Water runs through the connection.",
        "answers": ["bodies of water", "waterways", "water", "bodies and channels of water", "water bodies"],
    },
    {
        "name": "Playtest 07",
        "words": ["KNIFE", "KNEEL", "KNOCK", "WRITE", "GNOME"],
        "theme": "Words that begin with a silent letter",
        "themeHint": "Look closely at the sound each word starts with.",
        "answers": ["silent first letter", "silent first letters", "begin with a silent letter", "start with a silent letter", "silent letters"],
    },
    {
        "name": "Playtest 08",
        "words": ["MAPLE", "BIRCH", "CEDAR", "ASPEN", "OLIVE"],
        "theme": "Types of tree",
        "themeHint": "They all have roots.",
        "answers": ["trees", "tree", "types of tree", "kinds of tree"],
    },
]


def word_path(row: int, col: int, dr: int, dc: int):
    return [[row + step * dr, col + step * dc] for step in range(WORD_LENGTH)]


def possible_paths():
    paths = []
    for row in range(SIZE):
        for col in range(SIZE):
            for dr, dc in DIRECTIONS:
                path = word_path(row, col, dr, dc)
                if all(0 <= r < SIZE and 0 <= c < SIZE for r, c in path):
                    paths.append(path)
    return paths


ALL_PATHS = possible_paths()


def place_words(words: list[str], rng: random.Random):
    """Place all words without overlap so they can disappear in any order."""
    candidates = ALL_PATHS[:]
    rng.shuffle(candidates)
    used: set[tuple[int, int]] = set()
    placements = []

    def search(index: int):
        if index == len(words):
            return True
        options = candidates[:]
        rng.shuffle(options)
        # Prefer a direction not already used, which makes the hunt less repetitive.
        used_directions = {
            (item["cells"][1][0] - item["cells"][0][0], item["cells"][1][1] - item["cells"][0][1])
            for item in placements
        }
        options.sort(key=lambda path: (
            (path[1][0] - path[0][0], path[1][1] - path[0][1]) in used_directions,
            rng.random(),
        ))
        for path in options:
            coords = {tuple(cell) for cell in path}
            if coords & used:
                continue
            placements.append({"word": words[index], "cells": path})
            used.update(coords)
            if search(index + 1):
                return True
            placements.pop()
            used.difference_update(coords)
        return False

    if not search(0):
        raise RuntimeError(f"Could not place {words}")
    return placements


def occurrences(grid: list[list[str]], word: str):
    matches = []
    for path in ALL_PATHS:
        letters = "".join(grid[row][col] for row, col in path)
        if letters == word:
            matches.append(path)
    return matches


def make_puzzle(spec: dict, seed: int):
    for attempt in range(2_000):
        rng = random.Random(seed * 10_000 + attempt)
        placements = place_words(spec["words"], rng)
        grid = [[rng.choice(FILLER).upper() for _ in range(SIZE)] for _ in range(SIZE)]
        for item in placements:
            for letter, (row, col) in zip(item["word"], item["cells"]):
                grid[row][col] = letter
        if any(len(occurrences(grid, word)) != 1 for word in spec["words"]):
            continue
        replacement = [[rng.choice(FILLER).upper() for _ in range(SIZE)] for _ in range(SIZE)]
        # A transformed tile should visibly change.
        for item in placements:
            for row, col in item["cells"]:
                while replacement[row][col] == grid[row][col]:
                    replacement[row][col] = rng.choice(FILLER).upper()
        return {
            "id": seed,
            "name": spec["name"],
            "grid": ["".join(row) for row in grid],
            "replacement": ["".join(row) for row in replacement],
            "targets": placements,
            "theme": spec["theme"],
            "themeHint": spec["themeHint"],
            "themeAnswers": spec["answers"],
        }
    raise RuntimeError(f"Could not generate clean grid for {spec['name']}")


def generate(seed: int = 41):
    valid_words = sorted({
        word.strip().upper()
        for word in VOCAB_PATH.read_text().splitlines()
        if len(word.strip()) == WORD_LENGTH and word.strip().isalpha()
    })
    for spec in PUZZLES:
        missing = set(spec["words"]) - set(valid_words)
        if missing:
            raise RuntimeError(f"Theme words missing from ENABLE: {sorted(missing)}")
    puzzles = [make_puzzle(spec, seed + index) for index, spec in enumerate(PUZZLES)]
    return {
        "version": 1,
        "size": SIZE,
        "wordLength": WORD_LENGTH,
        "vocabulary": valid_words,
        "puzzles": puzzles,
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--seed", type=int, default=41)
    parser.add_argument("-o", "--output", type=Path, default=ROOT / "days.json")
    args = parser.parse_args()
    data = generate(args.seed)
    args.output.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n")
    print(f"Wrote {len(data['puzzles'])} Hidden Link puzzles to {args.output}")


if __name__ == "__main__":
    main()

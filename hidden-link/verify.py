#!/usr/bin/env python3
"""Independently verify every published Hidden Link puzzle."""

import json
from pathlib import Path


ROOT = Path(__file__).resolve().parent
DATA = json.loads((ROOT / "days.json").read_text())
ENABLE = {
    word.strip().upper()
    for word in (ROOT.parent / "letter-economy" / "data" / "enable1.txt").read_text().splitlines()
    if len(word.strip()) == 5 and word.strip().isalpha()
}


def all_paths(size, length=5):
    for row in range(size):
        for col in range(size):
            for dr in (-1, 0, 1):
                for dc in (-1, 0, 1):
                    if dr == dc == 0:
                        continue
                    path = [(row + step * dr, col + step * dc) for step in range(length)]
                    if all(0 <= r < size and 0 <= c < size for r, c in path):
                        yield path


assert DATA["version"] == 1
assert DATA["size"] == 6 and DATA["wordLength"] == 5
assert set(DATA["vocabulary"]) == ENABLE
assert len(DATA["puzzles"]) == 8
theme_names = set()

for puzzle in DATA["puzzles"]:
    assert len(puzzle["grid"]) == len(puzzle["replacement"]) == 6
    assert all(len(row) == 6 and row.isalpha() and row.isupper() for row in puzzle["grid"])
    assert all(len(row) == 6 and row.isalpha() and row.isupper() for row in puzzle["replacement"])
    assert len(puzzle["targets"]) == 5
    assert puzzle["theme"] not in theme_names
    theme_names.add(puzzle["theme"])
    occupied = set()
    targets = {target["word"] for target in puzzle["targets"]}
    assert len(targets) == 5 and targets <= ENABLE
    assert puzzle["themeAnswers"] and all(len(answer.strip()) >= 3 for answer in puzzle["themeAnswers"])

    for target in puzzle["targets"]:
        cells = [tuple(cell) for cell in target["cells"]]
        assert len(cells) == 5 and len(set(cells)) == 5
        dr = cells[1][0] - cells[0][0]
        dc = cells[1][1] - cells[0][1]
        assert (dr, dc) != (0, 0) and dr in (-1, 0, 1) and dc in (-1, 0, 1)
        assert all(cells[index] == (cells[0][0] + index * dr, cells[0][1] + index * dc) for index in range(5))
        assert not occupied.intersection(cells), "Targets must survive discovery in any order"
        occupied.update(cells)
        letters = "".join(puzzle["grid"][row][col] for row, col in cells)
        assert letters == target["word"]
        assert all(puzzle["grid"][row][col] != puzzle["replacement"][row][col] for row, col in cells)

    for target in targets:
        matches = []
        for path in all_paths(6):
            letters = "".join(puzzle["grid"][row][col] for row, col in path)
            if letters == target:
                matches.append(path)
        assert len(matches) == 1, (puzzle["name"], target, len(matches))

print("PASS — 8 puzzles; 40 unique placements; all targets valid, isolated, and independently removable")

'use strict';
// Spool Sort rules and solver. Shared by the game (window.SpoolCore) and the
// Node scripts (require). A board is an array of pegs; each peg is an array of
// colour indices, bottom first. Moving lifts the whole top run of one colour
// and drops as much of it as fits onto an empty peg or a peg with the same top
// colour. A board is mended when every peg is empty or full of one colour.
(function (root) {
  const CAPACITY = 4;

  const top = peg => peg[peg.length - 1];
  function runLength(peg) {
    let n = 0;
    for (let i = peg.length - 1; i >= 0 && peg[i] === top(peg); i--) n++;
    return n;
  }
  const uniform = peg => peg.every(c => c === peg[0]);
  const isDone = (peg, cap = CAPACITY) => peg.length === cap && uniform(peg);

  // How many bobbins would move from peg a to peg b (0 when not allowed).
  function moveCount(board, a, b, cap = CAPACITY) {
    if (a === b) return 0;
    const from = board[a], to = board[b];
    if (!from.length || to.length >= cap) return 0;
    if (to.length && top(to) !== top(from)) return 0;
    return Math.min(runLength(from), cap - to.length);
  }

  function applyMove(board, a, b, cap = CAPACITY) {
    const n = moveCount(board, a, b, cap);
    if (!n) return null;
    const next = board.map(p => p.slice());
    next[b].push(...next[a].splice(next[a].length - n, n));
    return next;
  }

  const solved = (board, cap = CAPACITY) => board.every(p => !p.length || isDone(p, cap));

  // Legal moves, minus the ones that can never help: moving a peg that holds
  // only one colour onto an empty peg just swaps two pegs.
  function usefulMoves(board, cap = CAPACITY) {
    const moves = [];
    let emptyTried = false;
    for (let a = 0; a < board.length; a++) {
      const from = board[a];
      if (!from.length || isDone(from, cap)) continue;
      emptyTried = false;
      for (let b = 0; b < board.length; b++) {
        if (!moveCount(board, a, b, cap)) continue;
        if (!board[b].length) {
          if (uniform(from) || emptyTried) continue; // all empty pegs are alike
          emptyTried = true;
        }
        moves.push([a, b]);
      }
    }
    return moves;
  }

  const key = board => board.map(p => p.join(',')).sort().join('|');

  // Bobbins sitting above a colour change can't stay where they are.
  function misplaced(board) {
    let h = 0;
    for (const peg of board) {
      let i = 0;
      while (i < peg.length && peg[i] === peg[0]) i++;
      h += peg.length - i;
    }
    return h;
  }

  // Best-first search. Returns {path} (list of [from, to]), {unsolvable: true}
  // when every reachable board was tried, or {unknown: true} past the limit.
  function solve(board, {cap = CAPACITY, limit = 150000} = {}) {
    if (solved(board, cap)) return {path: []};
    const heap = [], seen = new Set([key(board)]);
    let tick = 0;
    const push = node => {
      heap.push(node);
      let i = heap.length - 1;
      while (i) {
        const p = (i - 1) >> 1;
        if (less(heap[p], heap[i])) break;
        [heap[p], heap[i]] = [heap[i], heap[p]]; i = p;
      }
    };
    const less = (x, y) => x.f < y.f || (x.f === y.f && x.t < y.t);
    const pop = () => {
      const first = heap[0], last = heap.pop();
      if (heap.length) {
        heap[0] = last;
        let i = 0;
        for (;;) {
          const l = 2 * i + 1, r = l + 1;
          let m = i;
          if (l < heap.length && less(heap[l], heap[m])) m = l;
          if (r < heap.length && less(heap[r], heap[m])) m = r;
          if (m === i) break;
          [heap[m], heap[i]] = [heap[i], heap[m]]; i = m;
        }
      }
      return first;
    };
    push({board, g: 0, f: misplaced(board), t: tick++, parent: null, move: null});
    while (heap.length) {
      if (seen.size > limit) return {unknown: true};
      const node = pop();
      for (const move of usefulMoves(node.board, cap)) {
        const next = applyMove(node.board, move[0], move[1], cap);
        const k = key(next);
        if (seen.has(k)) continue;
        seen.add(k);
        const child = {board: next, g: node.g + 1, f: node.g + 1 + 3 * misplaced(next), t: tick++, parent: node, move};
        if (solved(next, cap)) {
          const path = [];
          for (let n = child; n.parent; n = n.parent) path.unshift(n.move);
          return {path};
        }
        push(child);
      }
    }
    return {unsolvable: true};
  }

  // Bank format: pegs separated by "|", colours as letters a–j, bottom first.
  const decode = text => text.split('|').map(p => [...p].map(ch => ch.charCodeAt(0) - 97));
  const encode = board => board.map(p => p.map(c => String.fromCharCode(97 + c)).join('')).join('|');

  const api = {CAPACITY, top, runLength, isDone, moveCount, applyMove, solved, usefulMoves, misplaced, solve, key, decode, encode};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SpoolCore = api;
})(typeof window !== 'undefined' ? window : globalThis);

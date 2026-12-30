#!/usr/bin/env python3
"""五点有向图小实验 / Python 3.8+ / 只在终端输出，不读写数据或联网。

顶点 S,A,B,C,T。没有自环、重边、入 S、出 T 或 S 直达 T 的弧。
12 条候选有向弧各取或不取，共 4096 幅有标号图。每条弧容量 1。
用简单路打包、删弧、删中间点和增广路四种独立思路进行有限交叉检查。
从仓库根目录运行 python3 -I -B experiments/five_nodes.py。结果只能覆盖这批图，不构成一般证明。
"""
from itertools import permutations, combinations
from collections import Counter, deque

V = "SABCT"
INNER = V[1:-1]
ARCS = tuple(u + v for u in V[:-1] for v in V[1:] if u != v and u + v != "ST")
ROUTES = tuple("S" + "".join(p) + "T" for n in (1, 2, 3)
               for p in permutations(INNER, n))
USES = {p: {p[i:i + 2] for i in range(len(p) - 1)} for p in ROUTES}


def pack(routes, by_vertex):
    # at most three paths, since they must all leave S differently
    parts = {p: (set(p[1:-1]) if by_vertex else USES[p]) for p in routes}
    for size in (3, 2, 1):
        for group in combinations(routes, size):
            if all(parts[p].isdisjoint(parts[q]) for p, q in combinations(group, 2)):
                return group
    return ()


def disconnect(edges, by_vertex):
    # Independent reachability after deleting a subset of vertices or arcs.
    objects = INNER if by_vertex else edges
    for size in (0, 1, 2, 3):
        for subset in combinations(objects, size):
            reachable = {"S"}
            for _ in range(len(V) - 1):
                prev = len(reachable)
                for e in edges:
                    u, v = e
                    if u in reachable and (v if by_vertex else e) not in subset:
                        reachable.add(v)
                if "T" in reachable or len(reachable) == prev:
                    break
            if "T" not in reachable:
                return subset
    raise ArithmeticError("No separating set found")


def flow(edges):
    # Directed unit capacities. Reverse residual adds to any original reverse arc.
    residual = {u: {v: int(u + v in edges) for v in V} for u in V}
    amount = 0
    while True:
        prev = {"S": None}
        todo = deque(["S"])
        while todo and "T" not in prev:
            u = todo.popleft()
            for v in V:
                if residual[u][v] and v not in prev:
                    prev[v] = u
                    todo.append(v)
        if "T" not in prev:
            return amount
        v = "T"
        while v != "S":
            u = prev[v]
            residual[u][v] -= 1
            residual[v][u] += 1
            v = u
        amount += 1


def check(edges):
    routes = [p for p in ROUTES if USES[p].issubset(edges)]
    paths_e, paths_v = pack(routes, False), pack(routes, True)
    cut_e, cut_v = disconnect(edges, False), disconnect(edges, True)
    f = flow(edges)
    if not (len(cut_e) == len(paths_e) == f and
            len(cut_v) == len(paths_v) <= f):
        raise ArithmeticError((edges, paths_e, paths_v, cut_e, cut_v, f))
    return paths_e, paths_v, cut_e, cut_v, f


def enumerate_graphs():
    """按弧数递增遍历给定图族，返回计数和一个弧数最少的反例。"""
    counts = Counter()
    sample = None
    # Enumerate sparsest graphs first so the first difference is edge-minimal.
    for k in range(len(ARCS) + 1):
        for edges in combinations(ARCS, k):
            pe, pv, ce, cv, f = check(edges)
            counts[(len(pe), len(pv))] += 1
            if sample is None and len(pe) != len(pv):
                sample = (edges, pe, pv, ce, cv, f)
    if len(ARCS) != 12 or sum(counts.values()) != 4096 or sample is None:
        raise ArithmeticError("Unexpected enumeration size or no example")
    return counts, sample


def main():
    counts, sample = enumerate_graphs()
    print("All 4096 directed graphs checked. (edge-disjoint, vertex-disjoint) -> graphs")
    for pair in sorted(counts):
        print(pair, "->", counts[pair])
    print("Different answers:", sum(n for (e, v), n in counts.items() if e != v))
    edges, pe, pv, ce, cv, f = sample
    print("One smallest example (by arc count):", *edges)
    print("Edge-disjoint paths:", *pe, "| remove arcs:", *ce, "| unit flow:", f)
    print("Internally vertex-disjoint paths:", *pv, "| remove inner vertices:", *cv)
    print("Finite check only. No direct ST, loops, parallel arcs, arcs into S or out of T.")


if __name__ == "__main__":
    main()

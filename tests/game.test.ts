import { validEventDate, normalizeGiftValue } from "../app/game.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  draw,
  decodeLink,
  participants,
  normalizeDrawName,
} from "../app/game.ts";

test("cada pessoa tira outra e recebe um presente", () => {
  const names = ["João", "Luísa", "José 🎁", "Ana", "Bia"];
  for (let i = 0; i < 50; i++) {
    const pairs = draw(names);
    assert.deepEqual(
      pairs.map((pair) => pair.name),
      names,
    );
    assert.deepEqual(
      pairs.map((pair) => pair.recipient).sort(),
      [...names].sort(),
    );
    for (const pair of pairs) assert.notEqual(pair.name, pair.recipient);
  }
});

test("recusa listas incompletas ou repetidas", () => {
  assert.throws(() => draw(["Ana", "Bia"]));
  assert.throws(() => draw(["Ana", "Bia", "Ana"]));
});

test("aceita convites antigos e rejeita dados inválidos", () => {
  assert.deepEqual(decodeLink("WyJBbmEiLCJCaWEiXQ=="), ["Ana", "Bia"]);
  for (const token of ["!", btoa("null"), btoa('["Ana"," "]'), btoa('["Ana"]')])
    assert.equal(decodeLink(token), null);
});

test("valida os participantes antes de gravar", () => {
  assert.equal(participants(["Ana", " ana ", "Bia"]), null);
  assert.equal(participants(["Ana", null, "Bia"]), null);
  assert.equal(participants(["Ana", "a".repeat(51), "Bia"]), null);
  assert.deepEqual(participants([" Ana ", "José", "Bia"]), [
    "Ana",
    "José",
    "Bia",
  ]);
});

test("valida e normaliza o nome do amigo secreto", () => {
  assert.equal(normalizeDrawName("  Natal  da família "), "Natal da família");
  assert.equal(normalizeDrawName("a".repeat(100)), "a".repeat(100));
  for (const value of [undefined, 42, "", "  ", "a".repeat(101), "a\0b"])
    assert.equal(normalizeDrawName(value), null);
});

test("valida datas de calendário sem alterar o dia", () => {
  assert.ok(validEventDate("2028-02-29"));
  for (const value of ["2027-02-29", "2026-04-31", "2026-13-01", null, ""])
    assert.equal(validEventDate(value), false);
});

test("aceita reais com ponto ou vírgula e preserva os centavos", () => {
  assert.equal(normalizeGiftValue("125,5"), "125.50");
  assert.equal(normalizeGiftValue("50"), "50.00");
  assert.equal(normalizeGiftValue("0.01"), "0.01");
  for (const value of ["0", "-2", "0,001", "100000000", "", null])
    assert.equal(normalizeGiftValue(value), null);
});

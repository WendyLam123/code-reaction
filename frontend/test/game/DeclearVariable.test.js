import DeclearVariable from "../../src/GameLogic/blocks/DeclearVariable.js";
import {test, describe, expect, vi, beforeEach} from 'vitest';
import Validator from "../../src/GameLogic/blocks/Validator.js";
import SpriteRegistry from "../../src/GameLogic/blocks/SpriteRegistry.js";

const PROGRAM_BLOCKS = [
    {
    id: 1,
    belong: "global",
    type: "declaration",
    order: 1,
    values: {
      name: "block",
    },
  }
]

const BLOCK = {
    id: 1,
    belong: "global",
    type: "declaration",
    order: 1,
    values: {
      name: "block",
    },
};

let validator, block, spriteRegistry;

beforeEach(()=>{
    spriteRegistry = new SpriteRegistry();
    validator = new Validator(spriteRegistry);
    block = new DeclearVariable(BLOCK);
})

test("declare a block variable", () => {
  expect(block.validate(validator)).toBe(true);
  expect(validator.validationContext.declaredVariables.has("block")).toBe(true);
});

test('variable declared twice', ()=>{
    validator.addContext('declare_variable', BLOCK.values.name);

    const anotherDeclare = new DeclearVariable({
        id: 2,
        belong: "global",
        type: "declaration",
        order: 2,
        values: {
        name: "block",
        },
    });

    expect(anotherDeclare.validate(validator)).toBe(false);
    expect(validator.errors.has(anotherDeclare.id)).toBe(true);
})
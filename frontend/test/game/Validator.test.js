import {test, describe, expect, beforeEach} from 'vitest'
import Validator from '../../src/GameLogic/blocks/Validator.js';
import SpriteRegistry from '../../src/GameLogic/blocks/SpriteRegistry.js';
import CreateSprite from '../../src/GameLogic/blocks/CreateSprite.js';

const CODE_BLOCKS = [
  {
      id: 1,
      type: "declaration",
      belong: "global",
      order: 1,
      values: { 
        name: "block" 
      }
  },
  {
    id: 2,
    belong: "setup",
    type: "create_sprite",
    order: 2,
    values: {
      name: "block",
      x: 100,
      y: 200,
      width: 50,
      height: 160,
    },
  }
];

const BLOCK = {
    id: 2,
    belong: "setup",
    type: "create_sprite",
    order: 2,
    values: {
      name: "block",
      x: 100,
      y: 200,
      width: 50,
      height: 160,
    },
}

let validator;
let spriteRegistry;

beforeEach(()=>{
  spriteRegistry = new SpriteRegistry();
  validator = new Validator(spriteRegistry);
})

describe('add context', ()=>{
  test('add declared variable', ()=>{
    validator.addContext('declare_variable', "ball");
    expect(validator.validationContext.declaredVariables).toContain("ball");
  })

  test('validate if sprite is added to schedule', ()=>{
    validator.addContext('create_sprite', "block");
    expect(validator.validationContext.scheduledSprites).toContain("block");
  })
})

test('add error message to error map', ()=>{
  validator.addError("1", "Test Message");
  expect(validator.errors.has("1")).toBe(true);
})

describe('check context', ()=>{
  test('check undeclared variable', ()=>{
    const actual = validator.checkContext('declare_variable', 'block');
    expect(actual).toBe(false);
  })

  test('check declared variable', ()=>{
    validator.addContext('declare_variable', "block");

    const actual = validator.checkContext('declare_variable', 'block');
    expect(actual).toBe(true);
  })

  test('check created sprite', ()=>{
    validator.addContext('create_sprite', "block");

    const actual = validator.checkContext('create_sprite', 'block');
    expect(actual).toBe(true);
  })

  test('unknown context', ()=>{
    expect(()=>validator.checkContext('unknown')).toThrow();
  })
})

test('compiles a CreateSprite instance', () => {
  validator.compileBlocks(CODE_BLOCKS);

  expect(validator.plan.setup).toHaveLength(1);
  expect(validator.plan.setup[0]).toBeInstanceOf(CreateSprite);
})

test('compiles declaration and sprite blocks', ()=>{
    const success = validator.compileBlocks(CODE_BLOCKS);

    expect(success).toBe(true);
    expect(validator.errors.size).toBe(0);
    expect(validator.plan.global).toHaveLength(1);
    expect(validator.plan.setup).toHaveLength(1);
  })
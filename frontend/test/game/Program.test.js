import {test, describe, expect, beforeEach} from 'vitest'

import Program from '../../src/GameLogic/Progam.js';
import Matter, { Engine } from 'matter-js';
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

let program;

beforeEach(()=>{
  program = new Program(CODE_BLOCKS, Matter.Engine.create());
})

test('runs setup and creates a sprite', () => {
  expect(program.compileBlocks()).toBe(true);
  expect(program.setup()).toBe(true);
  expect(program.spriteRegistry.createdSprites.has('block')).toBe(true);
});

test('reset program', ()=>{
  program.reset();

  expect(program.getErrors().size).toBe(0);
  expect(program.validator.plan.global).toHaveLength(0);
  expect(program.validator.plan.setup).toHaveLength(0);
  expect(program.validator.plan.update).toHaveLength(0);
  expect(program.validator.plan.draw).toHaveLength(0);

  expect(program.validator.validationContext.declaredVariables.size).toBe(0);
  expect(program.validator.validationContext.scheduledSprites.size).toBe(0);


})

describe('Program integration', ()=>{
  test('setup created a sprite', ()=>{
    expect(program.compileBlocks()).toBe(true);
    expect(program.setup()).toBe(true);
    expect(Matter.Composite.allBodies(program.engine.world)).toHaveLength(1);
    expect(program.spriteRegistry.createdSprites.has("block")).toBe(true);
  })

  test('does not create a sprite if validation fail', ()=>{
    const invalidBlocks = [
    {
      id: 2,
      belong: "setup",
      type: "create_sprite",
      order: 1,
      values: {
        name: "block",
        x: 100,
        y: 200,
        width: 50,
        height: 160,
      },
    },
    {
        id: 1,
        type: "declaration",
        belong: "global",
        order: 2,
        values: { 
          name: "block" 
        }
    }
  ];

    program.blocks = invalidBlocks;
    expect(program.compileBlocks()).toBe(false);
    program.setup();

    expect(Matter.Composite.allBodies(program.engine.world)).toHaveLength(0);
    expect(program.getErrors().has(2)).toBe(true);    
  })
})
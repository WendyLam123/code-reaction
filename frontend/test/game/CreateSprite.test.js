import {test, describe, expect, vi, beforeEach} from 'vitest';
import CreateSprite from '../../src/GameLogic/blocks/CreateSprite.js';
import Program from '../../src/GameLogic/Progam.js';
import Matter from 'matter-js';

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

const PROGRAM_BLOCK = [{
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
}]

let program, sprite;

beforeEach(()=>{
    program = new Program(PROGRAM_BLOCK, Matter.Engine.create());
    sprite = new CreateSprite(BLOCK);
})


test('Create a Sprite instance successfully', () =>{
    program.addContext("declare_variable", BLOCK.values.name);

    expect(sprite.validate(program.validator)).toBe(true);
    sprite.execute(program);
    expect(Matter.Composite.allBodies(program.engine.world)).toHaveLength(1);
    expect(program.spriteRegistry.getSprite(BLOCK.values.name, "userBlock")).toBeDefined();
    expect(program.getErrors().size).toBe(0);

})

test('Sprite not declared before create', () =>{
    expect(sprite.validate(program.validator)).toBe(false);
    expect(program.getErrors().has(BLOCK.id)).toBe(true);
    expect(Matter.Composite.allBodies(program.engine.world)).toHaveLength(0);
})

test('Sprite created before', () =>{
    program.addContext("declare_variable", BLOCK.values.name);
    program.addContext("create_sprite", BLOCK.values.name);

    expect(sprite.validate(program.validator)).toBe(false);
    expect(program.spriteRegistry.getSprite(BLOCK.values.name, "userBlock")).toBeUndefined();
    expect(program.getErrors().has(BLOCK.id)).toBe(true);
})

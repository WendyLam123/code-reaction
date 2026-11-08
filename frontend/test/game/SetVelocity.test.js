import {test, describe, expect, vi, beforeEach} from 'vitest';
import SetVelocity from '../../src/GameLogic/blocks/SetVelocity.js';
import CreateSprite from '../../src/GameLogic/blocks/CreateSprite.js';
import Program from '../../src/GameLogic/Progam.js';
import Matter from 'matter-js';

const BLOCK = {
    id: 1,
    belong: "setup",
    type: "set_velocity",
    order: 1,
    values: {
      name: "block",
      val_x: 5,
      val_y: 10
    },
}

const PROGRAM_BLOCK = [{
    id: 1,
    belong: "setup",
    type: "set_velocity",
    order: 1,
    values: {
      name: "block",
      val_x: 5,
      val_y: 10
    },
}
]

let program, setVelocity;

beforeEach(()=>{
    program = new Program(PROGRAM_BLOCK, Matter.Engine.create());
    setVelocity = new SetVelocity(BLOCK);
})

test("validate string number input", ()=>{
    let testInValidInput = {
        id: 1,
        belong: "setup",
        type: "set_velocity",
        order: 1,
        values: {
        name: "block",
        val_x: "10",
        val_y: 5
        },
    }

    setVelocity = new SetVelocity(testInValidInput);
    
    program.addContext('create_sprite', 'block');

    expect(setVelocity.val_x).toBe(10);
    expect(setVelocity.val_y).toBe(5);

    expect(setVelocity.validate(program.validator)).toBe(true);
})

test("validate invalid input", ()=>{
    let testInValidInput = {
        id: 1,
        belong: "setup",
        type: "set_velocity",
        order: 1,
        values: {
        name: "block",
        val_x: "abc",
        val_y: ""
        },
    }

    setVelocity = new SetVelocity(testInValidInput);
    
    program.addContext('create_sprite', 'block');

    expect(setVelocity.validate(program.validator)).toBe(false);
    expect(program.getErrors().has(setVelocity.id)).toBe(true);
})

test("set velocity before sprite is created", ()=>{
    expect(setVelocity.validate(program.validator)).toBe(false);
    expect(program.getErrors().has(setVelocity.id)).toBe(true);
})

test("set created sprite the inputed x and y values", ()=>{
    const sprite = Matter.Bodies.rectangle(100, 100, 100, 100);
    program.spriteRegistry.addCreatedSprite("block", sprite);
    setVelocity.execute(program);

    const velocity =  Matter.Body.getVelocity(program.getSprite('block', 'userBlock'));

    expect(velocity.x).toBe(5);
    expect(velocity.y).toBe(10)

})
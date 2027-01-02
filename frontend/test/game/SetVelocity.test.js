
import { test, expect, beforeEach } from "vitest";
import SetVelocity from "../../src/GameLogic/blocks/SetVelocity.js";
import Program from "../../src/GameLogic/Progam.js";
import Matter from "matter-js";

const BLOCK = {
  id: 1,
  belong: "update",
  type: "set_velocity",
  order: 1,
  code: "setVelocity(block, 5, 10)",
  values: {
    target: {
      name: "block",
      source: "userBlock",
    },
    vel: {
      x: 5,
      y: 10,
    },
  },
};

const PROGRAM_BLOCK = [BLOCK];

let program, setVelocity;

beforeEach(() => {
  program = new Program(PROGRAM_BLOCK, Matter.Engine.create());
  setVelocity = new SetVelocity(BLOCK);
});

test("validate string number input", () => {
  const testInput = {
    ...BLOCK,
    values: {
      target: {
        name: "block",
        source: "userBlock",
      },
      vel: {
        x: "10",
        y: "5",
      },
    },
  };

  setVelocity = new SetVelocity(testInput);

  program.addContext("create_sprite", "block");

  expect(setVelocity.validate(program.validator)).toBe(true);
});

test("validate invalid input", () => {
  const testInput = {
    ...BLOCK,
    values: {
      target: {
        name: "block",
        source: "userBlock",
      },
      vel: {
        x: "abc",
        y: "",
      },
    },
  };

  setVelocity = new SetVelocity(testInput);

  program.addContext("create_sprite", "block");

  expect(setVelocity.validate(program.validator)).toBe(false);
  expect(program.getErrors().has(setVelocity.id)).toBe(true);
});

test("set velocity before sprite is created", () => {
  expect(setVelocity.validate(program.validator)).toBe(false);
  expect(program.getErrors().has(setVelocity.id)).toBe(true);
});

test("set created sprite the inputed x and y values", () => {
  const sprite = Matter.Bodies.rectangle(100, 100, 100, 100);

  program.spriteRegistry.addCreatedSprite("block", sprite);

  setVelocity.execute(program);

  const velocity = Matter.Body.getVelocity(
    program.getSprite("block", "userBlock")
  );

  expect(velocity.x).toBe(5);
  expect(velocity.y).toBe(10);
});

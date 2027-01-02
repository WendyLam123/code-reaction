import IfStatement from "../../src/GameLogic/blocks/IfStatement";
import { test, describe, expect, beforeEach } from "vitest";
import CreateSprite from "../../src/GameLogic/blocks/CreateSprite.js";
import Matter from "matter-js";
import CollisionCondition from "../../src/GameLogic/blocks/CollisionCondition.js";
import SpriteRegistry from "../../src/GameLogic/blocks/SpriteRegistry.js";
import Validator from "../../src/GameLogic/blocks/Validator.js";

//check collision

const IF_BLOCK = {
  id: 1,
  belong: "update",
  type: "if",
  code: "if statement",
  values: {
    condition: {
      id: 5,
      type: "condition",
      belong: "update",
      code: "touching(block, crateCollider)",
      values: {
        conditionType: "detectCollision",
        from: {
          name: "block",
          source: "userBlock",
        },
        to: {
          name: "crateCollider",
          source: "gameBlock",
        },
      },
    },
    actions: [
      {
        id: 6,
        type: "set_velocity",
        belong: "update",
        code: "setVelocity(block, 10, 15)",
        values: {
          target: {
            name: "block",
            source: "userBlock",
          },
          vel: { x: 10, y: 15 },
        },
      },
      {
        id: 7,
        type: "set_rotation",
        belong: "update",
        code: "setRotation(alien, 0)",
        values: {
          target: {
            name: "alien",
            source: "gameBlock",
          },
          rotation: 0,
        },
      },
    ],
  },
};

const CONDITION_BLOCK = {
  id: 8,
  type: "condition",
  belong: "update",
  code: "touching(block, crateCollider)",
  values: {
    conditionType: "detectCollision",
    from: {
      name: "block",
      source: "userBlock",
    },
    to: {
      name: "alien",
      source: "gameBlock",
    },
  },
};

const CREATE_BLOCK = {
  id: 2,
  type: "create_sprite",
  belong: "setup",
  code: "block = createSprite(100, 200, 50, 160)",
  values: {
    name: "block",
    x: 100,
    y: 200,
    width: 50,
    height: 160,
  },
};

const CREATE_ALIEN = {
  id: 3,
  type: "create_sprite",
  belong: "setup",
  code: "alien = createSprite(100, 200, 50, 160)",
  values: {
    name: "alien",
    x: 100,
    y: 200,
    width: 50,
    height: 160,
  },
};

let validator, spriteRegistry, ifBlock;
let block, alien, condition;
let collisionCondition;

beforeEach(() => {
    collisionCondition = new CollisionCondition(CONDITION_BLOCK.id, CONDITION_BLOCK.values);

  block = new CreateSprite(CREATE_BLOCK);
  alien = new CreateSprite(CREATE_ALIEN);

    spriteRegistry = new SpriteRegistry();
    validator = new Validator(spriteRegistry);

  ifBlock = new IfStatement(IF_BLOCK);
});

test("condition block not inside if statement and both sprites exist", () => {
  spriteRegistry.addGameObjects("alien", alien);
  validator.addContext("create_sprite", "block");

  const isValid = collisionCondition.validate(validator); 

  expect(isValid).toBe(false);
  expect(validator.getErrors().size).toBe(1);
  expect(validator.getErrors().get(8)).toBe(
    "Collision condition must be inside an if statement."
  );
});

test("condition block, if statement, and sprites exist", () => {
  spriteRegistry.addGameObjects("alien", alien);
  validator.addContext("create_sprite", "block");
  validator.addContext("if", "if");

  const isValid = collisionCondition.validate(validator); 

  expect(isValid).toBe(true);
  expect(validator.getErrors().size).toBe(0);
});

test("if statement exist but no sprites exist", () => {
  validator.addContext("if", "if");

  const isValid = collisionCondition.validate(validator); 

  expect(isValid).toBe(false);
  expect(validator.getErrors().size).toBe(1);
  expect(validator.getErrors().get(8)).toBe(
    "Sprite block and alien do not exist."
  );
});

test("only condition block exists", () => {

  const isValid = collisionCondition.validate(validator); 

  expect(isValid).toBe(false);
  expect(validator.getErrors().size).toBe(1);
  expect(validator.getErrors().get(8)).toBe(
    "Collision condition must be inside an if statement."
  );
});
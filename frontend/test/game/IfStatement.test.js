
import IfStatement from "../../src/GameLogic/blocks/IfStatement.js";
import { test, describe, expect, beforeEach } from "vitest";
import CreateSprite from "../../src/GameLogic/blocks/CreateSprite.js";
import Program from "../../src/GameLogic/Progam.js";
import Matter from "matter-js";

// Check distance
const IF_BLOCK1 = {
  id: 3,
  belong: "update",
  type: "if",
  order: 3,
  values: {
    condition: {
      id: 4,
      type: "condition",
      values: {
        conditionType: "detectDistance",
        target: {
          name: "crate",
          source: "gameBlock",
        },
        property: "x",
        operator: ">",
        value: 300,
      },
    },
    actions: [
      {
        id: 5,
        type: "set_velocity",
        belong: "update",
        code: "setVelocity(block, 0, 1.5)",
        values: {
          target: {
            name: "block",
            source: "userBlock",
          },
          vel: { x: 0, y: 1.5 },
        },
      },
      {
        id: 6,
        type: "set_velocity",
        belong: "update",
        code: "setVelocity(alien, 0.5, 10)",
        values: {
          target: {
            name: "alien",
            source: "gameBlock",
          },
          vel: { x: 0.5, y: 10 },
        },
      },
    ],
  },
};

// Check collision
const IF_BLOCK2 = {
  id: 7,
  belong: "update",
  type: "if",
  order: 4,
  values: {
    condition: {
      id: 8,
      type: "condition",
      values: {
        conditionType: "detectCollision",
        from: {
          name: "block",
          source: "userBlock",
        },
        to: {
          name: "crate",
          source: "gameBlock",
        },
      },
    },
    actions: [
      {
        id: 9,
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
        id: 10,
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

const CONDITION_SPRITE = {
  id: 1,
  belong: "setup",
  type: "create_sprite",
  order: 1,
  values: {
    name: "crate",
    x: 500,
    y: 200,
    width: 50,
    height: 160,
  },
};

const ACTION_SPRITE1 = {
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
};

const ACTION_SPRITE2 = {
  id: 11,
  belong: "setup",
  type: "create_sprite",
  order: 3,
  values: {
    name: "alien",
    x: 100,
    y: 400,
    width: 50,
    height: 160,
  },
};

let program;
let ifBlock1;
let ifBlock2;

let crate;
let block;
let alien;

beforeEach(() => {
  program = new Program([], Matter.Engine.create());

  ifBlock1 = new IfStatement(IF_BLOCK1);
  ifBlock2 = new IfStatement(IF_BLOCK2);

  crate = new CreateSprite(CONDITION_SPRITE).execute(program);
  block = new CreateSprite(ACTION_SPRITE1).execute(program);
  alien = new CreateSprite(ACTION_SPRITE2).execute(program);

  // Register game objects
  program.registerGameObject("crate", crate);
  program.registerGameObject("alien", alien);

  // Register validation context
  program.addContext("create_sprite", "block");
  program.addContext("create_sprite", "alien");
});

describe("setup", () => {
  test("initialize IfStatement", () => {
    expect(ifBlock1.id).toBe(IF_BLOCK1.id);
    expect(ifBlock1.condition).toEqual(IF_BLOCK1.values.condition);
    expect(ifBlock1.actions).toEqual(IF_BLOCK1.values.actions);
  });
});

describe("validation", () => {
  test("valid", () => {
    expect(ifBlock1.validate(program.validator)).toBe(true);
    expect(ifBlock1.conditions).toHaveLength(1);
    expect(ifBlock1.actionInstances).toHaveLength(2);
  });

  test("no condition target", () => {
    program.spriteRegistry.gameObjects.delete("crate");

    expect(ifBlock1.validate(program.validator)).toBe(false);

    expect(program.validator.getErrors().has(IF_BLOCK1.id)).toBe(true);
  });

  test("no one action target", () => {
    const testBlock = {
      ...IF_BLOCK1,
      values: {
        ...IF_BLOCK1.values,
        actions: [
          IF_BLOCK1.values.actions[0],
          {
            ...IF_BLOCK1.values.actions[1],
            values: {
              ...IF_BLOCK1.values.actions[1].values,
              target: {
                name: "missingAlien",
                source: "gameBlock",
              },
            },
          },
        ],
      },
    };

    const testIf = new IfStatement(testBlock);

    expect(testIf.validate(program.validator)).toBe(false);
    expect(program.validator.getErrors().has(testBlock.id)).toBe(true);
  });

  test("no action target context", () => {
    const testBlock = {
      ...IF_BLOCK1,
      values: {
        ...IF_BLOCK1.values,
        actions: [
          {
            ...IF_BLOCK1.values.actions[0],
            values: {
              ...IF_BLOCK1.values.actions[0].values,
              target: {
                name: "missingBlock",
                source: "userBlock",
              },
            },
          },
        ],
      },
    };

    const testIf = new IfStatement(testBlock);

    expect(testIf.validate(program.validator)).toBe(false);
    expect(program.validator.getErrors().has(testBlock.id)).toBe(true);
  });

  test("unknown condition property", () => {
    const testBlock = {
      ...IF_BLOCK1,
      values: {
        ...IF_BLOCK1.values,
        condition: {
          ...IF_BLOCK1.values.condition,
          values: {
            ...IF_BLOCK1.values.condition.values,
            property: "unknown",
          },
        },
      },
    };

    expect(new IfStatement(testBlock).validate(program.validator)).toBe(false);
    expect(program.validator.getErrors().has(testBlock.id)).toBe(true);
  });

  test("unknown condition operator", () => {
    const testBlock = {
      ...IF_BLOCK1,
      values: {
        ...IF_BLOCK1.values,
        condition: {
          ...IF_BLOCK1.values.condition,
          values: {
            ...IF_BLOCK1.values.condition.values,
            operator: "!=",
          },
        },
      },
    };

    const result = new IfStatement(testBlock).validate(program.validator);

    expect(result).toBe(false);

    // Error should belong to the IfStatement, not the Condition
    expect(program.validator.getErrors().has(testBlock.id)).toBe(true);
    expect(program.validator.getErrors().has(4)).toBe(false);
  });

  describe("distance condition value validation", () => {
    test.for([
      ["null", null, false],
      ["empty string", "", false],
      ["zero", 0, true],
    ])("condition value: %s", ([label, value, expected]) => {
      const testBlock = {
        ...IF_BLOCK1,
        values: {
          ...IF_BLOCK1.values,
          condition: {
            ...IF_BLOCK1.values.condition,
            values: {
              ...IF_BLOCK1.values.condition.values,
              value,
            },
          },
        },
      };

      expect(new IfStatement(testBlock).validate(program.validator)).toBe(
        expected,
      );
    });
  });

  test("unknown action type", () => {
    const testBlock = {
      ...IF_BLOCK1,
      values: {
        ...IF_BLOCK1.values,
        actions: [
          {
            ...IF_BLOCK1.values.actions[0],
            type: "unknown_action",
          },
        ],
      },
    };

    const result = new IfStatement(testBlock).validate(program.validator);

    expect(result).toBe(false);
    expect(program.validator.getErrors().has(testBlock.id)).toBe(true);
  });

  test("resets insideIf context after validation", () => {
    ifBlock1.validate(program.validator);

    expect(program.validator.checkContext("if", "if")).toBe(false);
  });
});

describe("execution", () => {
  test("does not execute actions when condition is false", () => {
    expect(ifBlock2.validate(program.validator)).toBe(true);

    const result = ifBlock2.execute(program);

    expect(result).toBe(true);

    const blockSprite = program.getSprite("block", "userBlock");
    const blockVelocity = Matter.Body.getVelocity(blockSprite);

    // Block should keep its original velocity
    expect(blockVelocity.x).toBe(0);
    expect(blockVelocity.y).toBe(0);
  });

  test("executes actions when condition is true", () => {
    expect(ifBlock1.validate(program.validator)).toBe(true);

    const result = ifBlock1.execute(program);

    expect(result).toBe(true);

    const blockSprite = program.getSprite("block", "userBlock");
    const alienSprite = program.getSprite("alien", "gameBlock");

    const blockVelocity = Matter.Body.getVelocity(blockSprite);
    const alienVelocity = Matter.Body.getVelocity(alienSprite);

    expect(blockVelocity.x).toBe(0);
    expect(blockVelocity.y).toBe(1.5);

    expect(alienVelocity.x).toBe(0.5);
    expect(alienVelocity.y).toBe(10);
  });
});

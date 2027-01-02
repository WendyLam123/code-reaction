
import Matter from "matter-js";
import Condition from "./Condition.js";

export default class CollisionCondition extends Condition {
  constructor(id, values, ifStatementId = null) {
    super(id, values, "detectCollision", ifStatementId);

    this.spriteA = values.from;
    this.spriteB = values.to;
  }

  validate(validator) {
    // Check if condition is inside an if statement
    if (!validator.checkContext("if", "if")) {
      this.addError(
        validator,
        "Collision condition must be inside an if statement.",
      );
      return false;
    }

    // Check whether both sprites exist
    const spriteAExists = this.checkSpriteExistence(
      validator,
      this.spriteA,
    );

    const spriteBExists = this.checkSpriteExistence(
      validator,
      this.spriteB,
    );

    if (!spriteAExists && !spriteBExists) {
      this.addError(
        validator,
        `Sprite ${this.spriteA?.name} and ${this.spriteB?.name} do not exist.`,
      );
      return false;
    }

    if (!spriteAExists) {
      this.addError(
        validator,
        `Sprite ${this.spriteA?.name} does not exist.`,
      );
      return false;
    }

    if (!spriteBExists) {
      this.addError(
        validator,
        `Sprite ${this.spriteB?.name} does not exist.`,
      );
      return false;
    }

    return true;
  }

  evaluate(program) {
  const from = program.getSprite(
    this.spriteA.name,
    this.spriteA.source,
  );

  const to = program.getSprite(
    this.spriteB.name,
    this.spriteB.source,
  );

  if (!from?.position || !to?.position) {
    return false;
  }

  return Matter.Query.collides(from, [to]).length > 0;
}
}

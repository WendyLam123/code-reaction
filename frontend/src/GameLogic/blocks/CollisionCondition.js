import Condition from "./Condition.js";

export default class CollisionCondition extends Condition {
  constructor(id, values) {
    super("collision");

    this.id = id;
    this.spriteA = values.from;
    this.spriteB = values.to;
  }

  validate(validator) {
    //check if if statement in the context of the program
    //check if one/more of the objects exist in the program / in the context

    if (!validator.checkContext("if", "if")) {
      validator.addError(
        this.id,
        `Collision condition must be inside an if statement.`,
      );
      return false;
    }
    
    const spriteAExists = this.checkSpriteExistence(validator, this.spriteA);
    const spriteBExists = this.checkSpriteExistence(validator, this.spriteB);

    if (!spriteAExists && !spriteBExists) {
      validator.addError(this.id, `Sprite ${this.spriteA.name} and ${this.spriteB.name} do not exist.`);
    } else if (!spriteAExists) {
      validator.addError(this.id, `Sprite ${this.spriteA.name} does not exist.`);
    } else if (!spriteBExists) {
      validator.addError(this.id, `Sprite ${this.spriteB.name} does not exist.`);
    }

    return spriteAExists && spriteBExists; // Return true if valid, false otherwise
  }

  execute(program) {
    const from = program.getSprite(this.spriteA.name, this.spriteA.source);

    const to = program.getSprite(this.spriteB.name, this.spriteB.source);

    if (!from?.position || !to?.position) {
      return false;
    }

    //Need to use Matter to detect collision between two sprites to know if they are colliding or not
    //if return true, then they are colliding, else they are not colliding
    return Matter.Query.collides(from, [to]).length > 0;
  }
}

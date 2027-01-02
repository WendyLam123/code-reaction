import Matter from "matter-js";
import Block from "./Block.js";

export default class SetRotation extends Block {
  constructor(block) {
    super(block);

    this.target = this.values.target;
    this.rotation = this.values.rotation;
  }

  validate(validator) {
    const { name, source } = this.target ?? {};

    if (!name || !source) {
      validator.addError(this.id, "Target sprite is required.");
      return false;
    }

    if (
      this.rotation === "" ||
      this.rotation === null ||
      this.rotation === undefined ||
      !Number.isFinite(Number(this.rotation))
    ) {
      validator.addError(this.id, "Rotation must be a number.");
      return false;
    }

    if (source === "userBlock") {
      if (!validator.checkContext("create_sprite", name)) {
        validator.addError(
          this.id,
          `Target sprite "${name}" does not exist.`
        );
        return false;
      }
    } else if (source === "gameBlock") {
      if (!validator.getSprite(name, source)) {
        validator.addError(
          this.id,
          `Target sprite "${name}" does not exist.`
        );
        return false;
      }
    } else {
      validator.addError(this.id, "Invalid target sprite source.");
      return false;
    }

    return true;
  }

  execute(program) {
    const { name, source } = this.target;

    const sprite = program.getSprite(name, source);

    if (!sprite) {
      return false;
    }

    Matter.Body.setAngle(sprite, Number(this.rotation));

    return true;
  }
}
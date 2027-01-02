import Matter from "matter-js";
import Block from "./Block";

export default class SetVelocity extends Block {
  constructor(block, parentIfId = null) {
    super(block, parentIfId);

    this.target = this.values.target;
    this.vel = this.values.vel;
  }

  validate(validator) {
    const { name, source } = this.target;
    const { x, y } = this.vel;

    // Check velocity values
    if (!Number.isFinite(Number(x)) || !Number.isFinite(Number(y))) {
      this.addError(validator, "Velocity values must be finite numbers.");
      return false;
    }

    // Check if sprite exists
    if (!validator.checkContext("create_sprite", name)) {
      this.addError(validator, `Sprite "${name}" has not been created.`);
      return false;
    }

    return true;
  }

  execute(program) {
    const { name, source } = this.target;
    const { x, y } = this.vel;

    const body = program.getSprite(name, source);

    if (!body) return;

    Matter.Body.setVelocity(body, {
      x: Number(x),
      y: Number(y),
    });
  }
}
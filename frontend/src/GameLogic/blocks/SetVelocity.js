import Matter from "matter-js";
import Block from "./Block";

export default class SetVelocity extends Block {
  constructor(block) {
    super(block);

    this.target = this.values.target;
    this.vel = this.values.vel;
  }

  validate(validator) {
    const { name, source } = this.target;
    const { x, y } = this.vel;

    // Check velocity values
    if (!Number.isFinite(Number(x)) || !Number.isFinite(Number(y))) {
      validator.addError(
        this.id,
        "Velocity values must be finite numbers."
      );
      return false;
    }

    // Check if sprite exists
    if (!validator.checkContext("create_sprite", name)) {
      validator.addError(
        this.id,
        `Sprite "${name}" has not been created.`
      );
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
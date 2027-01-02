import Condition from "./Condition.js";

const ALLOWED_PROPERTIES = ["x", "y", "vel.x", "vel.y"];

export default class DetectDistance extends Condition {
  constructor(id, values, ifStatementId = null) {
    super(id, values, "detectDistance", ifStatementId);

    this.target = values.target;
    this.property = values.property;
    this.operator = values.operator;
    this.value = values.value;
  }

validate(validator) {
  if (!this.isValidOperator(this.operator)) {
    this.addError(validator, `Invalid operator "${this.operator}".`);
    return false;
  }

  if (!validator.checkContext("if", "if")) {
    this.addError(
      validator,
      "Condition must be inside an if statement."
    );
    return false;
  }

  if (!this.checkSpriteExistence(validator, this.target)) {
    this.addError(
      validator,
      `Target sprite "${this.target?.name}" does not exist.`
    );
    return false;
  }

  if (!ALLOWED_PROPERTIES.includes(this.property)) {
    this.addError(validator, `Invalid property "${this.property}".`);
    return false;
  }

  if (!this.isValidNumber(this.value)) {
    this.addError(validator, "Condition value must be a number.");
    return false;
  }

  return true;
}

  evaluate(program) {
    const sprite = program.getSprite(
      this.target.name,
      this.target.source
    );

    if (!sprite) return false;

    let actual;

    switch (this.property) {
      case "x":
        actual = sprite.position.x;
        break;
      case "y":
        actual = sprite.position.y;
        break;
      case "vel.x":
        actual = sprite.velocity.x;
        break;
      case "vel.y":
        actual = sprite.velocity.y;
        break;
    }

    return this.compareValues(
      actual,
      Number(this.value),
      this.operator
    );
  }
}
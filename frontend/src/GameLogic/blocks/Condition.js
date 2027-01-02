const ALLOWED_OPERATORS = [">", "<", ">=", "<=", "===", "!=="];

export default class Condition {
  constructor(id, values, type, ifStatementId = null) {
    this.id = id;
    this.type = type;
    this.values = values;
    this.ifStatementId = ifStatementId;
  }

  addError(validator, message){
    const errorId = this.ifStatementId ?? this.id;
    validator.addError(errorId, message);
  }

  checkSpriteExistence(validator, sprite) {
    if (sprite?.source === "userBlock") {
      return validator.checkContext("create_sprite", sprite.name);
    }

    if (sprite?.source === "gameBlock") {
      return validator.getSprite(sprite.name, sprite.source) !== undefined;
    }

    return false;
  }

  isValidOperator(operator) {
    return ALLOWED_OPERATORS.includes(operator);
  }

  compareValues(actual, expected, operator) {
    switch (operator) {
      case ">":
        return actual > expected;
      case "<":
        return actual < expected;
      case ">=":
        return actual >= expected;
      case "<=":
        return actual <= expected;
      case "===":
        return actual === expected;
      case "!==":
        return actual !== expected;
      default:
        return false;
    }
  }

  isValidNumber(value) {
    return (
      value !== "" &&
      value !== null &&
      value !== undefined &&
      String(value).trim() !== "" &&
      Number.isFinite(Number(value))
    );
  }

  validate(validator) {
    throw new Error("validate() must be implemented");
  }

  evaluate(program) {
    throw new Error("evaluate() must be implemented");
  }
}

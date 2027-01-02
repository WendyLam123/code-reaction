import Block from "./Block.js";
import ConditionCreator from "./ConditionCreator.js";
import BlockCreator from "./BlockCreator.js";

export default class IfStatement extends Block {
  constructor(block) {
    super(block);

    this.condition = this.values.condition ?? [];
    this.actions = this.values.actions ?? [];

    this.conditionCreator = new ConditionCreator();
    this.blockCreator = new BlockCreator();

    this.conditions = [];
    this.actionInstances = [];
  }

  validate(validator) {
    if (this.condition.length < 1 || this.actions.length < 1) {
      validator.addError(
        this.id,
        "Each if statement should have at least 1 condition and action.",
      );
      return false;
    }

    this.conditions = [];
    this.actionInstances = [];

    // Mark that conditions are being validated inside an if statement
    validator.addContext("if", "if");

    // Validate conditions
    for (const rawCondition of this.condition) {
      const condition = this.conditionCreator.createCondition(rawCondition, this.id);

      if (!condition) {
        validator.addError(this.id, "Unknown condition type.");
        return false;
      }

      if (!condition.validate(validator)) {
        return false;
      }

      this.conditions.push(condition);
    }

    // Validate actions
    for (const rawAction of this.actions) {
      const action = this.blockCreator.createBlock(rawAction);

      if (!action) {
        validator.addError(
          this.id,
          `Unsupported action type "${rawAction.type}".`,
        );
        return false;
      }

      if (!action.validate(validator)) {
        return false;
      }

      this.actionInstances.push(action);
    }

    return true;
  }

  execute(program) {
    const allConditionsMet = this.conditions.every((condition) =>
      condition.evaluate(program),
    );

    if (!allConditionsMet) {
      return true;
    }

    for (const action of this.actionInstances) {
      action.execute(program);
    }

    return true;
  }
}

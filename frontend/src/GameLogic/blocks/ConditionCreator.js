import DetectDistance from "./detectDistance";
import CollisionCondition from "./CollisionCondition";

export default class ConditionCreator {
  createCondition(block, ifStatementId = null) {
    const { id, values } = block;

    switch (values.conditionType) {
      case "detectDistance":
        return new DetectDistance(id, values, ifStatementId);

      case "detectCollision":
        return new CollisionCondition(id, values, ifStatementId);

      default:
        return null;
    }
  }
}

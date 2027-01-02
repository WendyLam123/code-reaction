import React from "react";
import { useSortable } from "@dnd-kit/react/sortable";
import DropSlot from "./DropSlot";

export default function Item({
  id,
  index,
  column,
  content,
  item,
  conditionBlock,
  actionBlocks = [],
  updateBlockValues,
  updateIfVelocity,
}) {
  const { ref, isDragging } = useSortable({
    id,
    index,
    type: "item",
    accept: "item",
    group: column,
  });

  // Function to render the condition of an "if" block
  function renderCondition(condition) {
    if (!condition) return "Empty condition";

    if (condition.values.conditionType === "detectCollision") {
      return `touching(${condition.values.from.name}, ${condition.values.to.name})`;
    }

    return "Unknown condition";
  }

  // Function to render the actions of an "if" block
  function renderAction(action) {
    if (!action) return "Empty action";

    switch (action.type) {
      case "set_velocity":
        return `setVelocity(${action.values.target.name}, ${action.values.vel.x}, ${action.values.vel.y})`;

      case "set_rotation":
        return `setRotation(${action.values.target.name}, ${action.values.rotation})`;

      default:
        return "Unknown action";
    }
  }

  return (
    <div className="item" ref={ref} data-dragging={isDragging}>
      {item?.type === "declaration" ? (
        <>
          let{" "}
          <input
            id={`variable-${item.id}`}
            name={`variable-${item.id}`}
            type="text"
            value={item.values.name}
            onChange={(event) =>
              updateBlockValues(item.id, "name", event.target.value)
            }
          />
          ;
        </>
      ) : item?.type === "if" ? (
        <div className="ifStatement">
          <strong>if (</strong>

          <DropSlot id={`condition-${id}`} label="Drop condition here">
            {conditionBlock ? (
              <div
                key={conditionBlock.id}
                className="conditionBlock"
                data-block-id={conditionBlock.id}
              >
                {renderCondition(conditionBlock)}
              </div>
            ) : null}
          </DropSlot>

          <strong>) {"{"}</strong>

          <DropSlot id={`actions-${id}`} label="Drop actions here">
            {actionBlocks.length > 0
              ? actionBlocks.map((action) => (
                  <div
                    key={action.id}
                    className="actionBlock"
                    data-block-id={action.id}
                  >
                    {renderAction(action)}
                  </div>
                ))
              : null}
          </DropSlot>

          <strong>{"}"}</strong>
        </div>
      ) : (
        content
      )}
    </div>
  );
}

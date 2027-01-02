import { useDroppable } from "@dnd-kit/react";
import { CollisionPriority } from "@dnd-kit/abstract";

export default function DropSlot({ id, children, label }) {
  const { isDropTarget, ref } = useDroppable({
    id,
    type: "slot",
    accept: "item",
    collisionPriority: CollisionPriority.High,
  });

  return (
    <div
      ref={ref}
      className={`dropSlot ${isDropTarget ? "activeDrop" : ""}`} //activeDrop change appearance and let user know it's droppable
    >
        {/*if item(conditoin or actions) exist, render children, else render label (drop sth here)*/}
      {children ?? label}
    </div>
  );
}
import { React, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import Nav from "../../Nav";
import "./Game.css";
import { FaCaretRight, FaCaretLeft } from "react-icons/fa6";

import { DragDropProvider } from "@dnd-kit/react";
import { move } from "@dnd-kit/helpers";
import Column from "./Column";
import Item from "./Item";
import AlienRescue from "../../../GameLogic/lesson2_game";

export default function Game({ page, changePage, goToNextCourse }) {
  const { levelId } = useParams();
  const navigate = useNavigate();
  const [submittedCode, setSubmittedCode] = useState([]);
  const [errors, setErrors] = useState(new Map());
  const [win, setWin] = useState(false);
  const [reset, setReset] = useState(false);
  const [showHit, setShowHit] = useState(false);

  /*const codeBlocks = JSON.parse(page.game.code_blocks);
    const codeBlocksFormatted = codeBlocks.map((block, index) => ({
        id: index,
        content: block
    }));
    */

  /*
  const codeBlocksFormatted = [
  {
    id: 1,
    type: "declaration",
    belong: "global",
    //let block;
    code: "let block;",
    order: 1,
    values: {
      name: "block",
    },
  },
  {
    id: 2,
    type: "create_sprite",
    belong: "setup",
    code: "block = createSprite(100, 200, 100, 100);",
    order: 2,
    values: {
      name: "block",
      x: 100,
      y: 200,
      width: 50,
      height: 160,
    },
  },
  {
    id: 3,
    type: "if",
    belong: "update",
    code: "if (touching(block, crateCollider)) {\nsetVelocity(block, 3, -3);\nsetRotation(block, 0);}",
    order: 3,
    values: {
      condition: [
        {
          type: "detectCollision",
          from: {
            name: "block",
            source: "userBlock",
          },
          to: {
            name: "crateCollider",
            source: "gameBlock",
          },
        },
      ],
      actions: [
        {
          type: "set_velocity",
          values: {
            target: {
              name: "block",
              source: "userBlock",
            },
            vel: { x: 3, y: -5 },
          },
        },
        {
          type: "set_rotation",
          values: {
            target: {
              name: "block",
              source: "userBlock",
            },
            rotation: 0,
          },
        },
      ],
    },
  },
];
*/
  const codeBlocksFormatted = [
    {
      id: 1,
      type: "declaration",
      belong: "global",
      code: "let block;",
      values: {
        name: "block",
      },
    },
    {
      id: 2,
      type: "create_sprite",
      belong: "setup",
      code: "block = createSprite(100, 200, 100, 100);",
      values: {
        name: "block",
        x: 100,
        y: 200,
        width: 50,
        height: 160,
      },
    },
    {
      id: 3,
      type: "if",
      belong: "update",
      code: "if statement",
      values: {
        condition: null,
        actions: [],
      },
    },
    {
      id: 4,
      type: "condition",
      belong: "update",
      code: "touching(block, crateCollider)",
      values: {
        conditionType: "detectCollision",
        from: {
          name: "block",
          source: "userBlock",
        },
        to: {
          name: "crateCollider",
          source: "gameBlock",
        },
      },
    },
    {
      id: 5,
      type: "set_velocity",
      belong: "update",
      code: "setVelocity(block, 3, -5)",
      values: {
        target: {
          name: "block",
          source: "userBlock",
        },
        vel: {
          x: 3,
          y: -5,
        },
      },
    },
    {
      id: 6,
      type: "set_rotation",
      belong: "update",
      code: "setRotation(block, 0)",
      values: {
        target: {
          name: "block",
          source: "userBlock",
        },
        rotation: 0,
      },
    },
  ];

  const [items, setItems] = useState({
    ToolBox: [...codeBlocksFormatted],
    WorkSpace: [],
  });

  function handleSlotDrop(event) {
    if (event.canceled) return;

    const { source, target } = event.operation;
    if (!source || !target) return;

    const sourceId = String(source.id);
    const targetId = String(target.id);

    setItems((prev) => {
      // Find the dragged block
      const draggedBlock = [...prev.ToolBox, ...prev.WorkSpace].find(
        (block) => String(block.id) === sourceId,
      );

      if (!draggedBlock) return prev;

      // =================================
      // CASE 1: Drop If Statement into Toolbox
      // =================================

      if (targetId === "ToolBox" && draggedBlock.type === "if") {
        const { condition, actions } = draggedBlock.values;

        // Restore nested blocks to Toolbox
        const restoredBlocks = [
          ...(condition ? [condition] : []),
          ...actions,
        ].map((block) => ({
          ...block,
          belong: "update",
        }));

        // Remove If Statement from both columns
        const newToolBox = prev.ToolBox.filter(
          (block) => String(block.id) !== sourceId,
        );

        const newWorkSpace = prev.WorkSpace.filter(
          (block) => String(block.id) !== sourceId,
        );

        return {
          ToolBox: [...newToolBox, ...restoredBlocks],
          WorkSpace: newWorkSpace,
        };
      }

      // =================================
      // CASE 2: Drop into nested slots
      // =================================

      const match = targetId.match(/^(condition|actions)-(\d+)$/);

      if (!match) return prev;

      const [, slotType, ifBlockId] = match;

      // Find target If Statement
      const targetIf = prev.WorkSpace.find(
        (block) => String(block.id) === ifBlockId && block.type === "if",
      );

      if (!targetIf) return prev;

      // Prevent dropping an IfStatement into its own slot
      if (draggedBlock.type === "if") return prev;

      // Validate Condition
      if (slotType === "condition") {
        if (draggedBlock.type !== "condition") return prev;

        // Only one condition is allowed
        if (targetIf.values.condition !== null) return prev;
      }

      // Validate Actions
      if (slotType === "actions") {
        const allowedActions = ["set_velocity", "set_rotation"];

        if (!allowedActions.includes(draggedBlock.type)) {
          return prev;
        }
      }

      // =================================
      // CASE 3: Remove dragged block from
      // its original location
      // =================================

      const newToolBox = prev.ToolBox.filter(
        (block) => String(block.id) !== sourceId,
      );

      const newWorkSpace = prev.WorkSpace.filter(
        (block) => String(block.id) !== sourceId,
      );

      // =================================
      // CASE 4: Insert block into IfStatement
      // =================================

      const updatedWorkSpace = newWorkSpace.map((block) => {
        if (String(block.id) !== ifBlockId) return block;

        if (slotType === "condition") {
          return {
            ...block,
            values: {
              ...block.values,
              condition: draggedBlock,
            },
          };
        }

        return {
          ...block,
          values: {
            ...block.values,
            actions: [...block.values.actions, draggedBlock],
          },
        };
      });

      return {
        ToolBox: newToolBox,
        WorkSpace: updatedWorkSpace,
      };
    });
  }

  function updateBlockValues(blockId, placeToChange, value) {
    setItems((prev) => ({
      ...prev,
      WorkSpace: prev.WorkSpace.map((block) => {
        // Normal block
        if (String(block.id) === String(blockId)) {
          return {
            ...block,
            values: {
              ...block.values,
              [placeToChange]: value,
            },
          };
        }

        // If Statement
        if (block.type === "if") {
          const condition =
            block.values.condition?.id === blockId
              ? {
                  ...block.values.condition,
                  values: {
                    ...block.values.condition.values,
                    [placeToChange]: value,
                  },
                }
              : block.values.condition;

          const actions = block.values.actions.map((action) => {
            if (String(action.id) !== String(blockId)) {
              return action;
            }

            return {
              ...action,
              values: {
                ...action.values,
                [placeToChange]: value,
              },
            };
          });

          return {
            ...block,
            values: {
              ...block.values,
              condition,
              actions,
            },
          };
        }

        return block;
      }),
    }));
  }

  function updateIfVelocity(blockId, axis, value) {
    setItems((prev) => ({
      ...prev,
      WorkSpace: prev.WorkSpace.map((block) => {
        if (block.type !== "if") {
          if (
            String(block.id) === String(blockId) &&
            block.type === "set_velocity"
          ) {
            return {
              ...block,
              values: {
                ...block.values,
                vel: {
                  ...block.values.vel,
                  [axis]: value,
                },
              },
            };
          }

          return block;
        }

        return {
          ...block,
          values: {
            ...block.values,
            actions: block.values.actions.map((action) => {
              if (
                String(action.id) !== String(blockId) ||
                action.type !== "set_velocity"
              ) {
                return action;
              }

              return {
                ...action,
                values: {
                  ...action.values,
                  vel: {
                    ...action.values.vel,
                    [axis]: value,
                  },
                },
              };
            }),
          },
        };
      }),
    }));
  }

  function submitCode() {
    //console.log(items["WorkSpace"]);
    setSubmittedCode(items["WorkSpace"]);
    setErrors(new Map());
    setWin(false);
  }

  function resetGame() {
    setItems({
      ToolBox: [...codeBlocksFormatted],
      WorkSpace: [],
    });

    setSubmittedCode([]);
    setErrors(new Map());
    setWin(false);

    setReset((prev) => !prev);
  }

  return (
    <DragDropProvider
      //Fix drag-and-drop behavior: Blocks occasionally flicker or temporarily disappear while dragging, although they can still be successfully dropped into the Workspace.
      onDragOver={(event) => {
        const targetId = String(event.operation.target?.id ?? "");

        // Don't use normal column movement for nested slots
        if (/^(condition|actions)-\d+$/.test(targetId)) {
          return;
        }

        setItems((items) => move(items, event));
      }}
      onDragEnd={handleSlotDrop}
    >
      <div className="mainContainer">
        <div className="leftPanel">
          <AlienRescue
            CODE_BLOCKS={submittedCode}
            setErrors={setErrors}
            setWin={setWin}
            reset={reset}
          />
        </div>

        {win && (
          <div id="winNote">
            <p id="win"></p>
            <button
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
              onClick={goToNextCourse}
            >
              Go to next level <FaCaretRight size="50px" />
            </button>
          </div>
        )}

        <div className="wholerightPanel">
          <div className="toolBox">
            <p id="toolBoxTitle">ToolBox</p>
            <Column id="ToolBox" className="toolBoxContainer">
              {items.ToolBox.map((item, index) => (
                <Item
                  key={item.id}
                  id={item.id}
                  index={index}
                  column="ToolBox"
                  content={item.code}
                  item={item}
                />
              ))}
            </Column>
          </div>

          <button className="check-btn" id="check" onClick={submitCode}>
            <i className="fa-solid fa-play"></i>
          </button>

          <div className="rightPanel">
            <div className="rightPaneltop">
              <button
                className="nextButton"
                onClick={() => changePage("previous")}
              >
                <FaCaretLeft size="30px" />
              </button>

              <h1>{page.game.title}</h1>

              <button className="nextButton" onClick={goToNextCourse}>
                <FaCaretRight size="30px" />
              </button>

              <button className="resetGame" onClick={resetGame}>
                Reset
              </button>

              <Nav />
            </div>

            <div className="rightPanelInstruction">
              {
                <div
                  dangerouslySetInnerHTML={{ __html: page.game.instructions }}
                />
              }

              <div className="collapsible">
                <button
                  className="collapsibleButton"
                  onClick={() => setShowHit((prev) => !prev)}
                >
                  Click Here To See Hint
                </button>
                {showHit && (
                  <div className="collapsibleContent">
                    {
                      <div
                        dangerouslySetInnerHTML={{ __html: page.game.tips }}
                      />
                    }
                  </div>
                )}
              </div>
            </div>

            <Column id="WorkSpace" className="codingSection">
              {items.WorkSpace.filter((item) => !item.parentId).map(
                (item, index) => {
                  const error = errors.get(item.id);

                  const conditionBlock =
                    item.type === "if" ? item.values.condition : null;

                  const actionBlocks =
                    item.type === "if" ? item.values.actions : [];

                  return (
                    <div key={item.id} className="workSpaceRow">
                      <div className="errorContainer">
                        <div
                          className={`errorDot ${error ? "hasError" : ""}`}
                          title={error || ""}
                        ></div>

                        {error && <div className="errorMessage">{error}</div>}
                      </div>

                      <Item
                        id={item.id}
                        index={index}
                        column="WorkSpace"
                        content={item.code}
                        item={item}
                        conditionBlock={conditionBlock}
                        actionBlocks={actionBlocks}
                        updateBlockValues={updateBlockValues}
                        updateIfVelocity={updateIfVelocity}
                      />
                    </div>
                  );
                },
              )}
            </Column>
          </div>
        </div>
      </div>
    </DragDropProvider>
  );
}

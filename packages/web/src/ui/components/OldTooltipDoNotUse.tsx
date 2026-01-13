import React, { FC, ReactNode } from "react";
import { Tooltip as ReactTooltip } from "react-tooltip";

type Props = {
  id?: string;
  content?: string;
  children?: ReactNode;
};

/**
 * @deprecated
 *
 * This component is deprecated and should not be used.
 */
export const OldTooltipDoNotUse: FC<Props> = ({ id, content, children }) => {
  return (
    <ReactTooltip
      id={id}
      content={content}
      style={{
        border: "1px solid gray",
        background: "white",
        boxShadow: "0 1px 3px 0 rgb(0 0 0 / 0.2)",
        color: "black",
        borderRadius: "12px",
      }}
    >
      {children}
    </ReactTooltip>
  );
};

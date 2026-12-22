import React from "react";
import { TRACK_STAGES, getStageIndex } from "../utils/tracking";

const OrderTracker = ({ order, cancelled }) => {
  if (cancelled) {
    return (
      <div className="ss-track-cancelled">
        <i className="bi bi-x-circle" aria-hidden="true" /> This order was cancelled.
      </div>
    );
  }

  const current = getStageIndex(order);

  return (
    <ol className="ss-track" aria-label="Order progress">
      {TRACK_STAGES.map((stage, index) => (
        <li
          key={stage.label}
          className={index < current ? "done" : index === current ? "current" : ""}
          aria-current={index === current ? "step" : undefined}
        >
          <span className="ss-track-dot">
            <i className={`bi ${index < current ? "bi-check-lg" : stage.icon}`} aria-hidden="true" />
          </span>
          <small>{stage.label}</small>
        </li>
      ))}
    </ol>
  );
};

export default OrderTracker;

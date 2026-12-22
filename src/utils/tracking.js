export const TRACK_STAGES = [
  { label: "Placed", icon: "bi-receipt" },
  { label: "Confirmed", icon: "bi-check2-circle" },
  { label: "Packed", icon: "bi-box-seam" },
  { label: "Shipped", icon: "bi-truck" },
  { label: "Out for delivery", icon: "bi-bicycle" },
  { label: "Delivered", icon: "bi-house-heart" },
];

// Demo simulation: one stage every STEP_MS after the order was placed.
const STEP_MS = 60 * 1000;

export const getStageIndex = (order) => {
  const created = new Date(order.createdAt || order.date || Date.now()).getTime();
  const elapsed = Math.max(0, Date.now() - created);
  return Math.min(TRACK_STAGES.length - 1, Math.floor(elapsed / STEP_MS));
};

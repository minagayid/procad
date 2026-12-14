// Schedule at most one frame per invalidation burst; never run an idle loop.
export function createRenderScheduler(requestFrame, paint) {
  let pending = false;
  return function invalidate() {
    if (pending) return;
    pending = true;
    requestFrame(() => {
      pending = false;
      paint();
    });
  };
}

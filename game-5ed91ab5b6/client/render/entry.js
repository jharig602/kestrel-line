// Give the browser a turn between expensive parts of a district build.
// The synchronous map viewer and the deployment path consume the same steps.
export async function prepareSteps(steps,active,progress,pause,now=()=>performance.now()) {
  let start=now();
  try {
    while(active()){
      const step=steps.next();
      if(step.done)return step.value;
      if(now()-start<12)continue;
      progress(step.value);
      await pause();
      start=now();
    }
    return null;
  } finally {
    steps.return();
  }
}

// A submitted terrain frame can still be in flight. Do not force a
// synchronous graphics readback when the lineup opens on a cold driver.
export async function finishEntry(ctx,active,pause) {
  if(ctx.isContextLost())throw Error('Graphics context unavailable');
  const sync=ctx.fenceSync(ctx.SYNC_GPU_COMMANDS_COMPLETE,0);
  if(!sync)return;
  try {
    ctx.flush();
    while(active()){
      const state=ctx.clientWaitSync(sync,0,0);
      if(ctx.isContextLost())throw Error('Graphics context unavailable');
      if(state!==ctx.TIMEOUT_EXPIRED)return;
      await pause();
    }
  } finally {
    ctx.deleteSync(sync);
  }
}

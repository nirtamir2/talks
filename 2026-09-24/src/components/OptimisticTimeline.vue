<template>
  <div
    class="optimistic-timeline"
    aria-label="An optimistic addition and its two possible outcomes"
  >
    <div class="phase">
      <h2>Before</h2>
      <p class="source">Server: original list</p>
      <div class="list">
        <div class="todo">Learn signals</div>
        <div class="empty">No new todo yet</div>
      </div>
      <p>The UI shows the confirmed list.</p>
    </div>

    <div class="phase">
      <h2>Saving</h2>
      <p class="source">Server: write pending</p>
      <div class="list">
        <div class="todo">Learn signals</div>
        <div class="todo temporary">Try Solid 2 <small>temporary</small></div>
      </div>
      <p>The edit appears immediately.</p>
    </div>

    <div class="outcomes">
      <div class="outcome-label">Two possible outcomes</div>
      <div class="phase success">
        <h2>Saved</h2>
        <p class="source">Server: includes new todo</p>
        <div class="list">
          <div class="todo">Learn signals</div>
          <div class="todo confirmed">Try Solid 2 <small>confirmed</small></div>
        </div>
        <p>Refresh confirms the row.<br />The temporary edit ends.</p>
      </div>

      <div class="phase failure">
        <h2>Rejected</h2>
        <p class="source">Server: original list</p>
        <div class="list">
          <div class="todo">Learn signals</div>
          <div class="empty removed">Try Solid 2</div>
        </div>
        <p>The temporary row disappears.<br />The view shows an error.</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.optimistic-timeline {
  display: grid;
  grid-template-columns: 1fr 1fr 2fr;
  gap: 1.2rem;
  margin-top: 3.2rem;
  font-size: 1rem;
}

.outcomes {
  position: relative;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.2rem;
}

.outcome-label {
  position: absolute;
  top: -1.9rem;
  width: 100%;
  color: #9ba7b6;
  font-size: 0.8rem;
  text-align: center;
}

.phase {
  border-top: 2px solid #3a4658;
  padding-top: 0.85rem;
}

h2 {
  margin: 0;
  font-size: 1.45rem;
  font-weight: 600;
}

.source {
  min-height: 2.7rem;
  margin: 0.5rem 0 0.7rem;
  color: #9ba7b6;
  font-size: 0.85rem;
}

.list {
  min-height: 7.5rem;
}

.todo,
.empty {
  min-height: 2.8rem;
  padding: 0.55rem 0;
  border-bottom: 1px solid #3a4658;
}

.temporary {
  color: #e8b86d;
  border-bottom-style: dashed;
}

.confirmed,
.success h2 {
  color: #6ee7d2;
}

.failure h2 {
  color: #f1a5a5;
}

.empty {
  color: #9ba7b6;
  font-size: 0.85rem;
}

.removed {
  text-decoration: line-through;
  opacity: 0.6;
}

small {
  display: block;
  font-size: 0.7rem;
}

.phase > p:last-child {
  margin-top: 1rem;
  font-size: 0.85rem;
  line-height: 1.5;
}
</style>

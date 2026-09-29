<template>
  <div class="nr">
    <div class="col">
      <div class="heading">React</div>
      <div class="node write react-write">setCount(1)</div>
      <div class="arrow">↓</div>
      <div class="node fn react-fn">
        Counter()
        <span class="log">render</span>
      </div>
      <div class="arrow">↓</div>
      <div class="tree react-tree">
        <span>button</span>
        <span class="leaf">
          text
          <span class="n0">0</span>
          <span class="n1">1</span>
        </span>
      </div>
      <p>Counter renders again. React commits the changed text.</p>
    </div>

    <div class="col">
      <div class="heading">Solid</div>
      <div class="node write solid-write">setCount(1)</div>
      <div class="arrow faded">↓</div>
      <div class="node fn dashed">Counter()</div>
      <div class="arrow solid-arrow">↓</div>
      <div class="tree">
        <span class="quiet">button</span>
        <span class="leaf solid-leaf">
          text
          <span class="n0">0</span>
          <span class="n1">1</span>
        </span>
      </div>
      <p>The text binding updates. Counter does not rerun.</p>
    </div>
  </div>
</template>

<style scoped>
.nr {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2.5rem;
  margin-top: 0.5rem;
}

.col {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.heading {
  align-self: flex-start;
  margin-bottom: 0.6rem;
  font-size: 1.4rem;
  font-weight: 650;
}

.node,
.tree {
  width: 16rem;
  border-radius: 0.8rem;
  border: 2px solid #3a4658;
  background: #141414;
  text-align: center;
  font-family: ui-monospace, monospace;
}

.node {
  padding: 0.7rem 0.8rem;
}

.write {
  color: #f4f1ea;
}

.fn {
  color: #8b97a6;
}

.dashed {
  border-style: dashed;
  opacity: 0.55;
}

.arrow {
  height: 1.4rem;
  color: #3a4658;
  line-height: 1.4rem;
}

.faded {
  opacity: 0.35;
}

.tree {
  display: flex;
  justify-content: center;
  gap: 0.6rem;
  padding: 0.75rem 0.6rem;
  color: #8b97a6;
}

.leaf {
  position: relative;
  color: #f4f1ea;
}

.n0,
.n1 {
  display: inline-block;
  min-width: 0.8rem;
}

.n1 {
  position: absolute;
  opacity: 0;
}

.log {
  display: block;
  height: 0;
  overflow: hidden;
  color: #e8b86d;
  font-size: 0.75rem;
  opacity: 0;
}

.quiet {
  opacity: 0.45;
}

p {
  margin: 0.8rem 0 0;
  max-width: 18rem;
  text-align: center;
  font-size: 0.95rem;
  line-height: 1.35;
  color: #8b97a6;
}

.react-write {
  animation: pulse 4.8s infinite;
}

.react-fn {
  animation: run 4.8s infinite;
}

.react-fn .log {
  animation: log 4.8s infinite;
}

.react-tree {
  animation: tree 4.8s infinite;
}

.solid-write {
  animation: pulse 4.8s infinite;
}

.solid-arrow {
  animation: arrow 4.8s infinite;
}

.solid-leaf {
  animation: leaf 4.8s infinite;
}

.n0 {
  animation: hide-old 4.8s infinite;
}

.n1 {
  animation: show-new 4.8s infinite;
}

@keyframes pulse {
  0%,
  18%,
  100% {
    border-color: #3a4658;
    box-shadow: none;
  }
  6% {
    border-color: #6ee7d2;
    box-shadow: 0 0 0 4px rgb(110 231 210 / 15%);
  }
}

@keyframes run {
  0%,
  22%,
  58%,
  100% {
    border-color: #3a4658;
    color: #8b97a6;
    background: #141414;
  }
  34% {
    border-color: #e8b86d;
    color: #f4f1ea;
    background: #241c10;
  }
}

@keyframes log {
  0%,
  22%,
  62%,
  100% {
    height: 0;
    opacity: 0;
  }
  34%,
  52% {
    height: 1rem;
    opacity: 1;
  }
}

@keyframes tree {
  0%,
  48%,
  78%,
  100% {
    border-color: #3a4658;
  }
  60% {
    border-color: #e8b86d;
    background: #241c10;
  }
}

@keyframes arrow {
  0%,
  40%,
  100% {
    color: #3a4658;
  }
  55% {
    color: #6ee7d2;
  }
}

@keyframes leaf {
  0%,
  46%,
  80%,
  100% {
    color: #f4f1ea;
  }
  58% {
    color: #6ee7d2;
  }
}

@keyframes hide-old {
  0%,
  62% {
    opacity: 1;
  }
  70%,
  100% {
    opacity: 0;
  }
}

@keyframes show-new {
  0%,
  62% {
    opacity: 0;
  }
  70%,
  100% {
    opacity: 1;
  }
}
</style>

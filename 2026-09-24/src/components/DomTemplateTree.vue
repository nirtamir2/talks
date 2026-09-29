<script setup lang="ts">
import { ref } from "vue";

// An interactive diagram of the Solid example, rendered by Slidev's Vue host.
const count = ref(0);
</script>

<template>
  <div class="dom-diagram">
    <div class="demo">
      <p class="label">The counter</p>
      <button class="counter" @click="count++">Count {{ count }}</button>
      <p class="hint">Click to increment</p>
      <div class="signal">
        count() = <span>{{ count }}</span>
      </div>
      <p class="hint">Component setup: 1</p>
    </div>
    <div class="dom-tree">
      <p class="label">DOM created at setup</p>
      <ul>
        <li>
          <code>&lt;main&gt;</code>
          <ul>
            <li>
              <code>&lt;button&gt;</code>
              <ul>
                <li>
                  <code>"Count "</code><span class="note">fixed text</span>
                </li>
                <li>
                  <code :key="count" class="value">"{{ count }}"</code
                  ><span class="binding">count() updates this text node</span>
                </li>
              </ul>
            </li>
          </ul>
        </li>
      </ul>
      <p class="hint">The elements and fixed text keep their place.</p>
    </div>
  </div>
</template>

<style scoped>
.dom-diagram {
  display: grid;
  grid-template-columns: 0.8fr 1.7fr;
  gap: 3rem;
  margin-top: 2rem;
}
.label {
  color: #f4f1ea;
  font-size: 1.2rem;
  margin: 0 0 1.5rem;
}
.counter {
  border: 1px solid #6ee7d2;
  border-radius: 0.5rem;
  padding: 0.7rem 1.2rem;
  font:
    1.5rem ui-monospace,
    monospace;
  color: #6ee7d2;
  background: #142621;
  cursor: pointer;
}
.counter:focus-visible {
  outline: 2px solid #f4f1ea;
  outline-offset: 4px;
}
.hint,
.note {
  color: #8b97a6;
  font-size: 0.95rem;
}
.signal {
  margin-top: 2.3rem;
  font:
    1.2rem ui-monospace,
    monospace;
}
.signal span,
.binding {
  color: #6ee7d2;
}
ul {
  list-style: none;
  padding: 0;
  margin: 0;
}
ul ul {
  margin-left: 1rem;
  padding-left: 1.7rem;
  border-left: 2px solid #3a4658;
}
li {
  position: relative;
  padding-top: 1.1rem;
}
ul ul > li::before {
  content: "";
  position: absolute;
  left: -1.7rem;
  top: 2.1rem;
  width: 1.2rem;
  border-top: 2px solid #3a4658;
}
code {
  font-size: 1.3rem;
  color: #8b97a6 !important;
  background: transparent !important;
}
.note,
.binding {
  margin-left: 1rem;
  font-size: 0.9rem;
}
.value {
  display: inline-block;
  color: #6ee7d2 !important;
  animation: update 700ms ease-out;
}
.dom-tree > .hint {
  margin-top: 2rem;
}
@keyframes update {
  from {
    background: #236151 !important;
    box-shadow: 0 0 0 8px #236151;
  }
  to {
    box-shadow: 0 0 0 0 transparent;
  }
}
@media (prefers-reduced-motion: reduce) {
  .value {
    animation: none;
  }
}
</style>

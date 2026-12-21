import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { NeuralNetworkModel } from './useNeuralNetwork.svelte';
import type { ActivationType } from '../types';

const activations: ActivationType[] = ['sigmoid', 'tanh', 'relu'];

function loss(model: NeuralNetworkModel) {
  for (let i = 0; i < 5; i++) model.forwardStep(i);
  return (model.neuronValues.o0.val - model.target) ** 2;
}

describe('Backpropagation Playground', () => {
  for (const activation of activations) {
    it('renders the equations for every step using ' + activation, () => {
      const model = new NeuralNetworkModel(0.1, 0.9, 1, activation, 0.5, 0.8);
      do {
        model.handleStep();
        if (model.step === 'idle') break;
        expect(model.symbolicMath).toBeTruthy();
        expect(model.numericMath).toBeTruthy();
        for (const equation of [model.symbolicMath!, model.numericMath!]) {
          katex.renderToString(equation, { throwOnError: true });
        }
        if (model.step === 'backward' && model.subStep === 0) {
          expect(model.symbolicMath).toContain('2(\\hat y - y)');
          expect(model.numericMath).toContain(model.gradients.biases.o0.toFixed(6));
        }
      } while (model.epoch === 0);
    });

    for (const target of [0.1, 0.9]) {
      it(`matches numerical derivatives for ${activation} with target ${target}`, () => {
        const model = new NeuralNetworkModel(0.01, target, 1, activation, 0.5, 0.8);
        const before = loss(model);
        for (let i = 0; i < 5; i++) model.backwardStep(i);

        const h = 1e-5;
        for (const group of ['weights', 'biases'] as const) {
          for (const [key, value] of Object.entries(model[group])) {
            model[group][key] = value + h;
            const plus = loss(model);
            model[group][key] = value - h;
            const minus = loss(model);
            model[group][key] = value;
            expect(model.gradients[group][key]).toBeCloseTo((plus - minus) / (2 * h), 7);
          }
        }
        for (let i = 0; i < 15; i++) model.updateStep(i);
        expect(loss(model)).toBeLessThan(before);
      });
    }
  }

  it('starts the backward pass at the output and can replay a completed epoch', () => {
    const model = new NeuralNetworkModel(0.1, 0.9, 1, 'sigmoid', 0.5, 0.8);
    for (let i = 0; i < 7; i++) model.handleStep();
    expect(model.step).toBe('backward');
    expect(model.activeElement).toBe('o0');
    expect(model.gradients.biases.o0).toBeLessThan(0);
    for (let i = 0; i < 25 && model.epoch === 0; i++) model.handleStep();
    expect(model.epoch).toBe(1);
    model.handlePrevStep();
    expect(model.history).toHaveLength(0);
    model.handleStep();
    expect(model.history).toHaveLength(1);
  });
});

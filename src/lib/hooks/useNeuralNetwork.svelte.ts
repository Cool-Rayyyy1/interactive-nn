import * as math from '$lib/math/activation';
import type { NetworkState, TrainingStep, HistoryItem, NeuronValues, GradientState, ActivationType } from '$lib/types';

const INITIAL_WEIGHTS = {
  'i0-h1_0': 0.5, 'i0-h1_1': -0.2,
  'i1-h1_0': 0.1, 'i1-h1_1': 0.4,
  'h1_0-h2_0': 0.3, 'h1_0-h2_1': -0.5,
  'h1_1-h2_0': 0.2, 'h1_1-h2_1': 0.6,
  'h2_0-o0': 0.7, 'h2_1-o0': -0.3
};

const INITIAL_BIASES = {
  'h1_0': 0.1, 'h1_1': -0.1,
  'h2_0': 0.05, 'h2_1': -0.05,
  'o0': 0.2
};

const INITIAL_NEURON_VALUES: Record<string, NeuronValues> = {
  'i0': { val: 0.5, raw: 0.5, error: 0 },
  'i1': { val: 0.8, raw: 0.8, error: 0 },
  'h1_0': { val: 0, raw: 0, error: 0 },
  'h1_1': { val: 0, raw: 0, error: 0 },
  'h2_0': { val: 0, raw: 0, error: 0 },
  'h2_1': { val: 0, raw: 0, error: 0 },
  'o0': { val: 0, raw: 0, error: 0 },
};

export const WEIGHT_NOTATION: Record<string, string> = {
  'i0-h1_0': 'w_{1}',
  'i0-h1_1': 'w_{2}',
  'i1-h1_0': 'w_{3}',
  'i1-h1_1': 'w_{4}',
  'h1_0-h2_0': 'w_{5}',
  'h1_0-h2_1': 'w_{6}',
  'h1_1-h2_0': 'w_{7}',
  'h1_1-h2_1': 'w_{8}',
  'h2_0-o0': 'w_{9}',
  'h2_1-o0': 'w_{10}'
};

export const BIAS_NOTATION: Record<string, string> = {
  'h1_0': 'b_1', 'h1_1': 'b_2',
  'h2_0': 'b_3', 'h2_1': 'b_4',
  'o0': 'b_5'
};

export const ACTIVATION_NOTATION: Record<string, string> = {
  'i0': 'X_1',
  'i1': 'X_2',
  'h1_0': 'a_{1,1}',
  'h1_1': 'a_{1,2}',
  'h2_0': 'a_{2,1}',
  'h2_1': 'a_{2,2}',
  'o0': 'a_{3,1}'
};

// Mapping for Neuron labels in Latex
export const NEURON_NOTATION: Record<string, string> = {
  'i0': 'X_1',
  'i1': 'X_2',
  'h1_0': 'N_{11}',
  'h1_1': 'N_{12}',
  'h2_0': 'N_{21}',
  'h2_1': 'N_{22}',
  'o0': 'N_{31}'
};

const deltaLabel = (id: string) => ACTIVATION_NOTATION[id].replace('a_', '\\delta_');
const factor = (value: number, digits: number) => {
  const rounded = value.toFixed(digits);
  return value < 0 ? '(' + rounded + ')' : rounded;
};
export const phaseLengths = { forward: 6, backward: 5, update: 15 } as const;

export class NeuralNetworkModel {
  // Svelte 5 state properties using runes
  weights = $state<Record<string, number>>({ ...INITIAL_WEIGHTS });
  biases = $state<Record<string, number>>({ ...INITIAL_BIASES });
  neuronValues = $state<Record<string, NeuronValues>>({ ...INITIAL_NEURON_VALUES });
  gradients = $state<GradientState>({ weights: {}, biases: {} });
  step = $state<TrainingStep>('idle');
  subStep = $state<number>(0);
  activeElement = $state<string | null>(null);
  mathDetails = $state<string | null>(null);
  symbolicMath = $state<string | null>(null);
  numericMath = $state<string | null>(null);
  history = $state<HistoryItem[]>([]);
  epoch = $state<number>(0);
  stepHistory = $state<(NetworkState & { previousHistory?: HistoryItem[] })[]>([]);
  isTraining = $state<boolean>(false);

  // Configuration parameters
  learningRate: number;
  target: number;
  maxEpoch: number;
  activationType: ActivationType;
  x1: number;
  x2: number;

  private trainingInterval: any = null;

  constructor(learningRate: number, target: number, maxEpoch: number, activationType: ActivationType, x1: number, x2: number) {
    this.learningRate = learningRate;
    this.target = target;
    this.maxEpoch = maxEpoch;
    this.activationType = activationType;
    this.x1 = x1;
    this.x2 = x2;

    this.neuronValues['i0'] = { val: x1, raw: x1, error: 0 };
    this.neuronValues['i1'] = { val: x2, raw: x2, error: 0 };
  }

  // Update dynamic values
  updateConfig(learningRate: number, target: number, maxEpoch: number, activationType: ActivationType, x1: number, x2: number) {
    this.learningRate = learningRate;
    this.maxEpoch = maxEpoch;
    if (this.target === target && this.activationType === activationType && this.x1 === x1 && this.x2 === x2) return;

    // A new training example needs a fresh forward pass with a consistent set of weights.
    while (this.step !== 'idle' && this.stepHistory.length) this.handlePrevStep();
    this.target = target;
    this.activationType = activationType;
    this.x1 = x1;
    this.x2 = x2;
    this.clearPass();
    this.stepHistory = [];
  }

  private clearPass() {
    this.neuronValues = {
      ...INITIAL_NEURON_VALUES,
      i0: { val: this.x1, raw: this.x1, error: 0 },
      i1: { val: this.x2, raw: this.x2, error: 0 }
    };
    this.gradients = { weights: {}, biases: {} };
    this.activeElement = null;
    this.mathDetails = null;
    this.symbolicMath = null;
    this.numericMath = null;
    this.subStep = 0;
  }

  forwardStep(index: number) {
    const targets = ['h1_0', 'h1_1', 'h2_0', 'h2_1', 'o0'];

    if (index === 5) {
      // Squared error for this example
      const pred = this.neuronValues['o0'].val;
      const loss = Math.pow(this.target - pred, 2);
      this.activeElement = 'o0';
      this.symbolicMath = `L = (\\hat{y} - y)^2`;
      this.numericMath = `L = (${pred.toFixed(5)} - ${this.target.toFixed(2)})^2 \\approx ${loss.toFixed(6)}`;
      this.mathDetails = 'The loss is the squared difference between the prediction and the target.';
      return;
    }

    const targetId = targets[index];
    if (!targetId) return;

    this.activeElement = targetId;

    let sum = this.biases[targetId];
    const bKey = BIAS_NOTATION[targetId];
    let numericStr = this.biases[targetId].toFixed(4);

    let prevLayer: string[] = [];
    if (targetId.startsWith('h1')) prevLayer = ['i0', 'i1'];
    else if (targetId.startsWith('h2')) prevLayer = ['h1_0', 'h1_1'];
    else if (targetId.startsWith('o')) prevLayer = ['h2_0', 'h2_1'];

    let summationSymbolic = `${bKey}`;
    prevLayer.forEach(prevId => {
      const wKey = `${prevId}-${targetId}`;
      const w = this.weights[wKey];
      const v = this.neuronValues[prevId].val;
      sum += v * w;
      numericStr += ` + (${w.toFixed(4)} \\cdot ${factor(v, 4)})`;
      summationSymbolic += ` + (${WEIGHT_NOTATION[wKey]} \\cdot ${ACTIVATION_NOTATION[prevId]})`;
    });

    const activeVal = this.activationType === 'sigmoid' ? math.sigmoid(sum) : this.activationType === 'tanh' ? math.tanh(sum) : math.relu(sum);

    this.neuronValues[targetId] = {
      raw: sum,
      val: activeVal,
      error: this.neuronValues[targetId].error
    };

    const targetLabel = targetId === 'o0' ? '\\hat y' : ACTIVATION_NOTATION[targetId];
    const funcName = this.activationType === 'sigmoid' ? '\\sigma' : this.activationType === 'tanh' ? '\\tanh' : '\\text{ReLU}';
    this.symbolicMath = `${targetLabel} = ${funcName}(${summationSymbolic})`;
    this.numericMath = `${targetLabel} \\approx ${funcName}(${numericStr}) \\approx ${activeVal.toFixed(5)}`;
    this.mathDetails = `The weighted sum plus bias is ${sum.toFixed(4)}.`;
  }

  backwardStep(index: number) {
    // δ at a neuron is the derivative of loss with respect to its pre-activation z.
    const targets = ['o0', 'h2_0', 'h2_1', 'h1_0', 'h1_1'];
    const id = targets[index];
    if (!id) return;
    const z = this.neuronValues[id].raw;
    const slope = this.activationType === 'sigmoid' ? math.sigmoidDeriv(z)
      : this.activationType === 'tanh' ? math.tanhDeriv(z) : math.reluDeriv(z);
    const zLabel = ACTIVATION_NOTATION[id].replace('a_', 'z_');
    const label = deltaLabel(id);
    const derivative = this.activationType === 'sigmoid' ? "\\sigma'" :
      this.activationType === 'tanh' ? "\\tanh'" : "\\operatorname{ReLU}'";

    let upstream: number;
    let symbolic: string;
    let numeric: string;
    if (id === 'o0') {
      const prediction = this.neuronValues.o0.val;
      upstream = 2 * (prediction - this.target);
      symbolic = '2(\\hat y - y)';
      numeric = `2(${prediction.toFixed(5)} - ${this.target.toFixed(2)})`;
    } else {
      const children = id.startsWith('h1') ? ['h2_0', 'h2_1'] : ['o0'];
      upstream = children.reduce((sum, child) =>
        sum + this.weights[`${id}-${child}`] * this.neuronValues[child].error, 0);
      symbolic = children.map(child =>
        `${WEIGHT_NOTATION[id + '-' + child]} ${deltaLabel(child)}`).join(' + ');
      numeric = children.map(child =>
        `(${this.weights[id + '-' + child].toFixed(3)} \\cdot ${factor(this.neuronValues[child].error, 5)})`
      ).join(' + ');
    }

    const delta = upstream * slope;
    this.activeElement = id;
    this.neuronValues[id].error = delta;
    this.gradients.biases[id] = delta;
    for (const key of Object.keys(this.weights)) {
      const [from, to] = key.split('-');
      if (to === id) this.gradients.weights[key] = this.neuronValues[from].val * delta;
    }

    const sum = id.startsWith('h1');
    this.symbolicMath = `${label} = \\frac{\\partial L}{\\partial ${zLabel}} = ${sum ? '(' + symbolic + ')' : symbolic} \\cdot ${derivative}(${zLabel})`;
    this.numericMath = `${label} \\approx ${sum ? '(' + numeric + ')' : numeric} \\cdot ${slope.toFixed(4)} \\approx ${delta.toFixed(6)}`;
    this.mathDetails = id === 'o0'
      ? 'Here the loss is (ŷ − y)², so its derivative with respect to ŷ is 2(ŷ − y). The Derivatives lesson uses ½(ŷ − y)², where the ½ cancels the 2. Multiply by the slope of the output activation to get δ.'
      : 'Add the weighted gradients from the next layer, then multiply by the local activation slope.';
  }

  updateStep(index: number) {
    const weights = Object.keys(this.weights);
    const isWeight = index < weights.length;
    const key = isWeight ? weights[index] : Object.keys(this.biases)[index - weights.length];
    if (!key) return;
    const [from, to] = isWeight ? key.split('-') : ['', key];
    const parameters = isWeight ? this.weights : this.biases;
    const symbol = isWeight ? WEIGHT_NOTATION[key] : BIAS_NOTATION[key];
    const grad = isWeight ? this.gradients.weights[key] : this.gradients.biases[key];
    const previous = parameters[key];
    parameters[key] = previous - this.learningRate * grad;
    this.activeElement = key;

    const incoming = isWeight ? `${ACTIVATION_NOTATION[from]} \\cdot ` : '';
    const partial = `\\frac{\\partial L}{\\partial ${symbol}}`;
    this.symbolicMath = `${partial} = ${incoming}${deltaLabel(to)},\\quad ${symbol}^{\\rm new} = ${symbol} - \\eta \\cdot ${partial}`;
    this.numericMath = `${symbol}^{\\rm new} \\approx ${previous.toFixed(5)} - (${this.learningRate.toFixed(2)} \\cdot ${factor(grad, 6)}) \\approx ${parameters[key].toFixed(6)}`;
    this.mathDetails = isWeight
      ? 'The weight gradient is the incoming activation times the receiving neuron’s gradient.'
      : 'The bias adds directly to the weighted sum, so its gradient equals the neuron’s gradient.';
  }

  handleStep() {
    this.stepHistory.push({
      weights: { ...this.weights },
      biases: { ...this.biases },
      neuronValues: JSON.parse(JSON.stringify(this.neuronValues)),
      gradients: JSON.parse(JSON.stringify(this.gradients)),
      step: this.step,
      subStep: this.subStep,
      activeElement: this.activeElement,
      mathDetails: this.mathDetails,
      symbolicMath: this.symbolicMath,
      numericMath: this.numericMath,
      epoch: this.epoch,
      previousHistory: this.step === 'update' && this.subStep === phaseLengths.update - 1 ? [...this.history] : undefined
    });

    if (this.step === 'idle') {
      this.clearPass();
      this.step = 'forward';
      this.subStep = 0;
      this.forwardStep(0);
    } else if (this.step === 'forward') {
      if (this.subStep < phaseLengths.forward - 1) {
        this.subStep += 1;
        this.forwardStep(this.subStep);
      } else {
        this.step = 'backward';
        this.subStep = 0;
        this.backwardStep(0);
      }
    } else if (this.step === 'backward') {
      if (this.subStep < phaseLengths.backward - 1) {
        this.subStep += 1;
        this.backwardStep(this.subStep);
      } else {
        this.step = 'update';
        this.subStep = 0;
        this.updateStep(0);
      }
    } else if (this.step === 'update') {
      if (this.subStep < phaseLengths.update - 1) {
        this.subStep += 1;
        this.updateStep(this.subStep);
      } else {
        const loss = Math.pow(this.target - this.neuronValues['o0'].val, 2);
        this.history.push({ epoch: this.epoch + 1, loss });
        if (this.history.length > 50) this.history.shift();
        this.epoch += 1;
        this.step = 'idle';
        this.mathDetails = "Epoch Complete! Weights updated.";
        this.activeElement = null;
      }
    }
  }

  handlePrevStep() {
    if (this.stepHistory.length === 0) return;
    const prevState = this.stepHistory.pop()!;
    this.weights = { ...prevState.weights };
    this.biases = { ...prevState.biases };
    this.neuronValues = JSON.parse(JSON.stringify(prevState.neuronValues));
    this.gradients = JSON.parse(JSON.stringify(prevState.gradients));
    this.step = prevState.step;
    this.subStep = prevState.subStep;
    this.activeElement = prevState.activeElement;
    this.mathDetails = prevState.mathDetails;
    this.symbolicMath = prevState.symbolicMath;
    this.numericMath = prevState.numericMath;
    this.epoch = prevState.epoch;
    if (prevState.previousHistory) this.history = prevState.previousHistory;
  }

  reset() {
    this.weights = { ...INITIAL_WEIGHTS };
    this.biases = { ...INITIAL_BIASES };
    this.clearPass();
    this.history = [];
    this.epoch = 0;
    this.step = 'idle';
    this.stepHistory = [];
    this.isTraining = false;
    this.stopTrainingLoop();
  }

  startTrainingLoop() {
    this.isTraining = true;
    if (this.trainingInterval) clearInterval(this.trainingInterval);
    this.trainingInterval = setInterval(() => {
      if (this.epoch >= this.maxEpoch) {
        this.stopTrainingLoop();
        return;
      }
      this.handleStep();
    }, 450);
  }

  stopTrainingLoop() {
    this.isTraining = false;
    if (this.trainingInterval) {
      clearInterval(this.trainingInterval);
      this.trainingInterval = null;
    }
  }

  toggleTraining() {
    if (this.isTraining) {
      this.stopTrainingLoop();
    } else {
      this.startTrainingLoop();
    }
  }

  destroy() {
    this.stopTrainingLoop();
  }
}

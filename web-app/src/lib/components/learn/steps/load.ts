// The step types of the lesson player. Each is its own file, so a lesson loads only the ones it uses.
import type { Component } from 'svelte';
import type { PlayStep, PlayType, SceneId, StepProps } from '#lib/learn/types.js';
import type FinishScreen from '../Finish.svelte';
import { loadScene } from '../scenes/load.js';

export type StepComponent = Component<StepProps>;

const files = import.meta.glob<{ default: StepComponent }>('./*Step.svelte');
const loading = new Map<PlayType, Promise<StepComponent>>();
const ready = new Map<PlayType, StepComponent>();

/** 'question' lives in QuestionStep.svelte */
const fileOf = (type: PlayType) => `./${type[0].toUpperCase()}${type.slice(1)}Step.svelte`;

/** Rejects when the file is missing or the network drops; asking again then tries again. */
export function loadStep(type: PlayType): Promise<StepComponent> {
	const known = loading.get(type);
	if (known) return known;
	const file = files[fileOf(type)];
	const step = file
		? file().then((module) => {
				ready.set(type, module.default);
				return module.default;
			})
		: Promise.reject<StepComponent>(
				new Error(`No step "${type}": steps/${fileOf(type).slice(2)} is missing`)
			);
	loading.set(type, step);
	step.catch(() => loading.delete(type));
	return step;
}

/** The step, at once: the player draws it in the same frame as the tap, so it cannot wait. */
export function loadedStep(type: PlayType): StepComponent {
	const step = ready.get(type);
	if (!step) throw new Error(`Step "${type}" is not loaded: call preloadSteps first`);
	return step;
}

let finish: typeof FinishScreen | undefined;

/** The finish screen, at once. It comes with the steps, so the player's first download is smaller. */
export function loadedFinish(): typeof FinishScreen {
	if (!finish) throw new Error('The finish screen is not loaded: call preloadSteps first');
	return finish;
}

async function loadFinish() {
	finish = (await import('../Finish.svelte')).default;
}

/** The scene a step draws: a slider's own, or the one in its picture. */
function sceneOf(step: PlayStep): SceneId | null {
	if (step.type === 'slider') return step.scene;
	if ('picture' in step && step.picture && 'scene' in step.picture) return step.picture.scene;
	return null;
}

/**
 * Load everything the run draws with, the finish screen too, so nothing can open empty once the signal is gone. Rejects
 * when one file does not load.
 */
export async function preloadSteps(steps: PlayStep[]): Promise<void> {
	const types = new Set(steps.map((step) => step.type));
	const scenes = new Set(steps.map(sceneOf).filter((id) => id !== null));
	await Promise.all([...[...types].map(loadStep), ...[...scenes].map(loadScene), loadFinish()]);
}

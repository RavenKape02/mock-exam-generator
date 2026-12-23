// Scenes (moving drawings) by name. Each is its own file, so a page loads only the ones it shows.
import type { Component } from 'svelte';
import type { SceneId, SceneParams } from '#lib/learn/types.js';

export type SceneComponent = Component<{ value: number; params: SceneParams }>;

const files = import.meta.glob<{ default: SceneComponent }>('./*Scene.svelte');
const loaded = new Map<SceneId, Promise<SceneComponent>>();

/** 'fraction-bar' lives in FractionBarScene.svelte */
const fileOf = (id: SceneId) =>
	`./${id.replace(/(?:^|-)([a-z])/g, (_, c: string) => c.toUpperCase())}Scene.svelte`;

/** Rejects when the file is missing or the network drops; asking again then tries again. */
export function loadScene(id: SceneId): Promise<SceneComponent> {
	const known = loaded.get(id);
	if (known) return known;
	const file = files[fileOf(id)];
	const scene = file
		? file().then((module) => module.default)
		: Promise.reject<SceneComponent>(new Error(`No scene "${id}"`));
	loaded.set(id, scene);
	scene.catch(() => loaded.delete(id));
	return scene;
}

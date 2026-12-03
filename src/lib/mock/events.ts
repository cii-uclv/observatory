/**
 * Typed event bus for mock domain events.
 *
 * Notifications and audit entries are emitted after a mutation so future
 * screens can react without coupling to repository internals.
 */

import type { LogAuditoria, Notificacion } from "./types";

export interface MockEventMap {
	"notification.created": Notificacion;
	"audit.logged": LogAuditoria;
	"database.changed": void;
}

export type MockEventName = keyof MockEventMap;

type Listener<T> = (payload: T) => void;

export class MockEventBus {
	private listeners = new Map<MockEventName, Set<Listener<unknown>>>();

	on<E extends MockEventName>(event: E, listener: Listener<MockEventMap[E]>): () => void {
		const set = this.listeners.get(event) ?? new Set<Listener<unknown>>();
		set.add(listener as Listener<unknown>);
		this.listeners.set(event, set);

		return () => {
			set.delete(listener as Listener<unknown>);
		};
	}

	emit<E extends MockEventName>(event: E, payload: MockEventMap[E]): void {
		const set = this.listeners.get(event);
		if (!set) {
			return;
		}

		for (const listener of set) {
			(listener as Listener<MockEventMap[E]>)(payload);
		}
	}

	clear(): void {
		this.listeners.clear();
	}
}

export const mockEvents = new MockEventBus();

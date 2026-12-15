export type UpdateEvent =
  | "auth-changed"
  | "transactions-changed"
  | "categories-changed"
  | "household-settings-changed";

type EventCallback = () => void;

class EventUpdater {
  private callbacks = new Map<UpdateEvent, Set<EventCallback>>();

  on(event: UpdateEvent, callback: EventCallback) {
    const callbacks = this.callbacks.get(event) ?? new Set<EventCallback>();
    callbacks.add(callback);
    this.callbacks.set(event, callbacks);
  }

  off(event: UpdateEvent, callback: EventCallback) {
    const callbacks = this.callbacks.get(event);
    if (!callbacks) return;

    callbacks.delete(callback);
    if (!callbacks.size) this.callbacks.delete(event);
  }

  fire(event: UpdateEvent) {
    this.callbacks.get(event)?.forEach((callback) => callback());
  }
}

export const eventUpdater = new EventUpdater();

export type UpdateEvent =
| 'event-0'  
| 'event-1';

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

    if (!callbacks.size) {
      this.callbacks.delete(event);
    } else {
      this.callbacks.set(event, callbacks);
    }
  }

  fire(event: UpdateEvent) {
    const callbacks = this.callbacks.get(event);
    if (!callbacks) return;
    callbacks.forEach((cb) => cb());
  }
}

export const eventUpdater = new EventUpdater();
import { ProxyCreation } from "../generated/ProxyFactory/ProxyFactory";
import { SafeEvent } from "../generated/templates";

export function handleNewProxy(event: ProxyCreation): void {
  SafeEvent.create(event.params.proxy);
}

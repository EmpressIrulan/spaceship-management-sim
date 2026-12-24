export function escapeHtml(text: string): string {
  return text.replace(/[&<>"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[character]!);
}

function sameElement(current: Node, next: Node): boolean {
  return current.nodeType === next.nodeType && current.nodeName === next.nodeName;
}

function patchNode(current: Node, next: Node): void {
  if (!(current instanceof Element) || !(next instanceof Element)) {
    if (current.nodeValue !== next.nodeValue) current.nodeValue = next.nodeValue;
    return;
  }
  for (const { name } of [...current.attributes]) if (!next.hasAttribute(name)) current.removeAttribute(name);
  for (const { name, value } of next.attributes) if (current.getAttribute(name) !== value) current.setAttribute(name, value);
  patchChildren(current, next);
}

function patchChildren(current: Element, next: ParentNode): void {
  const wanted = [...next.childNodes];
  wanted.forEach((node, index) => {
    const existing = current.childNodes[index];
    if (!existing) current.append(node);
    else if (sameElement(existing, node)) patchNode(existing, node);
    else existing.replaceWith(node);
  });
  while (current.childNodes.length > wanted.length) current.lastChild!.remove();
}

// Changes only what differs. Replacing the whole panel every frame would drop
// a click that starts on one frame and ends on another.
export function patchHtml(element: HTMLElement, html: string): void {
  const template = document.createElement("template");
  template.innerHTML = html;
  patchChildren(element, template.content);
}

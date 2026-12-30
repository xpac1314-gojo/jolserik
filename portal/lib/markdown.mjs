// Reject unsupported destinations, including reference definitions, after Markdown decoding.
export function safeMarkdown() {
  return (tree) => {
    function visit(parent) {
      if (!parent.children) return;
      parent.children = parent.children.filter((n) => n.type !== "html");
      for (const child of parent.children) {
        if (
          ["link", "definition", "image"].includes(child.type) &&
          !/^https?:\/\/|^#[\w-]+$/i.test(child.url)
        )
          throw Error("Unsupported Markdown destination: " + child.url);
        visit(child);
      }
    }
    visit(tree);
  };
}

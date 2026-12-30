import examples from '../data/blueprints.json';

export default function blueprintExamples() {
  const getPicture = (node) => {
    const image = node.type === 'paragraph' && node.children.length === 1 && node.children[0];
    return image && image.type === 'image' && /\/(bp-[a-z0-9-]+)\.png$/.exec(image.url)?.[1];
  };

  const visit = (parent, file) => {
    const children = [];
    let last = null;
    for (const node of parent.children) {
      const picture = getPicture(node);
      if (!picture) {
        last = null;
        if (node.children) {
          visit(node, file);
        }
        children.push(node);
        continue;
      }
      const example = examples.pictures[picture];
      if (!example) {
        throw new Error(`${file.path}: ${picture}.png is missing in src/data/blueprints.json`);
      }
      if (last?.example !== example) {
        last = {
          example,
          node: {
            type: 'mdxJsxFlowElement',
            name: 'BlueprintExample',
            attributes: [
              {type: 'mdxJsxAttribute', name: 'file', value: example},
              {type: 'mdxJsxAttribute', name: 'facts', value: JSON.stringify(examples.graphs[example])},
            ],
            children: [],
          },
        };
        children.push(last.node);
      }
      last.node.children.push(node);
    }
    parent.children = children;
  };

  return visit;
}

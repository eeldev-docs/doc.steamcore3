import React, {useEffect, useRef, useState} from 'react';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import IconCopy from '@theme/Icon/Copy';
import IconSuccess from '@theme/Icon/Success';

function Steps({kind, name}) {
  if (kind === 'function') {
    return (
      <>
        Select <strong>Functions</strong> in the <strong>My Blueprint</strong> panel of your Blueprint and press{' '}
        <kbd>Ctrl+V</kbd>.
      </>
    );
  }
  if (kind === 'override') {
    return (
      <>
        Override <strong>{name}</strong> in your Blueprint. Paste with <kbd>Ctrl+V</kbd> in the graph that opens, and
        connect the start node as in the picture.
      </>
    );
  }
  return (
    <>
      Open the event graph of your Blueprint, select an empty place and press <kbd>Ctrl+V</kbd>.
    </>
  );
}

export default function BlueprintExample({file, facts, children}) {
  const {kind, name, label, asks, needs} = JSON.parse(facts);
  const url = useBaseUrl(`/blueprints/${file}.txt`);
  const help = useBaseUrl('/getting-started/blueprint-examples');
  const request = useRef(null);
  const timer = useRef(null);
  const [result, setResult] = useState(null);
  const [isFresh, setIsFresh] = useState(false);

  useEffect(() => () => clearTimeout(timer.current), []);

  const load = () => {
    request.current ??= fetch(url).then((response) => {
      if (!response.ok) {
        throw new Error(`${url}: ${response.status}`);
      }
      return response.text();
    });
    return request.current;
  };

  const prepare = () => {
    load().catch(() => {
      request.current = null;
    });
  };

  const copy = async () => {
    try {
      const text = load().then((value) => new Blob([value], {type: 'text/plain'}));
      await navigator.clipboard.write([new ClipboardItem({'text/plain': text})]);
      setResult('copied');
      setIsFresh(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setIsFresh(false), 2000);
    } catch {
      request.current = null;
      setResult('failed');
    }
  };

  return (
    <div className="eel-blueprint">
      <div className="eel-blueprint__bar">
        <span>{label}</span>
        <button
          type="button"
          className="eel-blueprint__copy"
          aria-label={`Copy the example: ${label}`}
          onPointerEnter={prepare}
          onFocus={prepare}
          onClick={copy}>
          {isFresh ? <IconSuccess /> : <IconCopy />}
          {isFresh ? 'Copied' : 'Copy'}
        </button>
      </div>
      <div className="eel-blueprint__help" role="status">
        {result === 'copied' && (
          <>
            <p>
              <Steps kind={kind} name={name} />
              {asks && (
                <>
                  {' '}
                  Unreal asks about function references. Keep <strong>Do Nothing</strong> and select{' '}
                  <strong>Confirm</strong>. Then choose <strong>File &gt; Refresh All Nodes</strong>.
                </>
              )}
            </p>
            {needs.length > 0 && (
              <>
                <p>The example uses these. Add what is missing, with the same names:</p>
                <dl>
                  {needs.map(({title, items}) => (
                    <React.Fragment key={title}>
                      <dt>{title}</dt>
                      <dd>
                        {items.map(([item, type]) => (
                          <span key={item}>
                            <code>{item}</code> {type}
                          </span>
                        ))}
                      </dd>
                    </React.Fragment>
                  ))}
                </dl>
              </>
            )}
            <p>
              <Link to={help}>How to use the examples</Link>
            </p>
          </>
        )}
        {result === 'failed' && (
          <p>
            Your browser could not copy the example.{' '}
            <a href={url} target="_blank" rel="noreferrer">
              Open it as text
            </a>
            , select all of it and copy it.
          </p>
        )}
      </div>
      {children}
    </div>
  );
}

import { parseDescription, parseInline } from "../utils/catalog";

function Inline({ text }: { text: string }) {
  return (
    <>
      {parseInline(text).map((part, i) =>
        part.bold ? <strong key={i}>{part.text}</strong> : part.italic ? <em key={i}>{part.text}</em> : <span key={i}>{part.text}</span>,
      )}
    </>
  );
}

export function RichText({ text }: { text: string }) {
  const blocks = parseDescription(text);
  if (blocks.length === 0) return <p className="muted">Sem descrição disponível.</p>;
  return (
    <div className="rich">
      {blocks.map((block, i) => {
        if (block.kind === "paragraph")
          return (
            <p key={i}>
              <Inline text={block.text} />
            </p>
          );
        if (block.kind === "list")
          return (
            <ul key={i}>
              {block.items.map((item, j) => (
                <li key={j}>
                  <Inline text={item} />
                </li>
              ))}
            </ul>
          );
        const [head, ...body] = block.rows;
        return (
          <div className="table-wrap" key={i}>
            <table>
              <thead>
                <tr>
                  {head.map((c, j) => (
                    <th key={j}>
                      <Inline text={c} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {body.map((row, r) => (
                  <tr key={r}>
                    {row.map((c, j) => (
                      <td key={j}>
                        <Inline text={c} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      })}
    </div>
  );
}

import { SHORT_LINK_BASE, type Link } from "../api";
import { formatDate } from "../format";

interface LinkTableProps {
  links: Link[];
  selectedCode: string | null;
  onSelect: (code: string) => void;
  onDelete: (code: string) => void;
}

export default function LinkTable({ links, selectedCode, onSelect, onDelete }: LinkTableProps) {
  if (links.length === 0) {
    return <p>No links yet.</p>;
  }

  return (
    <table>
      <thead>
        <tr>
          <th>Code</th>
          <th>Original URL</th>
          <th>Clicks</th>
          <th>Expires</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        {links.map((link) => (
          <tr key={link.short_code} className={link.short_code === selectedCode ? "selected" : undefined}>
            <td>
              <a href={`${SHORT_LINK_BASE}/${link.short_code}`} target="_blank" rel="noreferrer">
                {link.short_code}
              </a>
            </td>
            <td className="url" title={link.original_url}>
              {link.original_url}
            </td>
            <td>{link.clicks}</td>
            <td>{formatDate(link.expires_at)}</td>
            <td className="actions">
              <button type="button" onClick={() => onSelect(link.short_code)}>
                Stats
              </button>
              <button type="button" className="danger" onClick={() => onDelete(link.short_code)}>
                Delete
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
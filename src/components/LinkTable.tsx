import { SHORT_LINK_BASE, type Link } from "../api";

interface LinkTableProps {
  links: Link[];
}

function formatDate(value: string | null): string {
  return value ? new Date(value).toLocaleString() : "Never";
}

export default function LinkTable({ links }: LinkTableProps) {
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
        </tr>
      </thead>
      <tbody>
        {links.map((link) => (
          <tr key={link.short_code}>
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
          </tr>
        ))}
      </tbody>
    </table>
  );
}
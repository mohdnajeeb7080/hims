import React from 'react';

export default function SimpleTable(props) {
  const columns = props.columns;
  const rows = props.rows;

  return (
    <div className="tablewrap">
      <table>
        <thead>
          <tr>
            {columns.map(function (col) { return <th key={col.title}>{col.title}</th>; })}
          </tr>
        </thead>
        <tbody>
          {rows.map(function (row, index) {
            return (
              <tr key={index}>
                {columns.map(function (col) {
                  let value = row[col.key];
                  if (col.show) value = col.show(value, row);
                  if (value === null || value === undefined || value === '') value = '-';
                  return <td key={col.title}>{value}</td>;
                })}
              </tr>
            );
          })}
          {rows.length === 0 && (
            <tr><td colSpan={columns.length} className="muted">{props.empty || 'Nothing to show'}</td></tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

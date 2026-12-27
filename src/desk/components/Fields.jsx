/** The fields of an order and an invoice side by side; the ones that don't match stand out. */
export default function Fields({ columns, fields }) {
  return (
    <table className="fields">
      <thead>
        <tr>
          {columns.map((c) => (
            <th key={c} scope="col">
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {fields.map((f) => (
          <tr key={f.label} className={f.order === f.invoice ? undefined : "differs"}>
            <th scope="row">{f.label}</th>
            <td>{f.order}</td>
            <td>{f.invoice}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

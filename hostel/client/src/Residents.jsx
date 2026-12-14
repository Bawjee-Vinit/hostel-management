import List from './List';

export default function Residents() {
  return <List path="/residents" fields={['roll', 'name', 'room']} search="Search: start of name or roll"
    heads={['Roll', 'Name', 'Room', 'Fee', 'Actions']}
    row={(r, run) => [r.roll, r.name, r.room, r.feePaid ? 'Paid' : 'Pending', <>
      <button onClick={() => run(`/residents/${r._id}/fee`, 'POST', { feePaid: !r.feePaid })}>{r.feePaid ? 'Mark pending' : 'Mark paid'}</button>
      <button onClick={() => confirm('Vacate this student?') && run(`/residents/${r._id}`, 'DELETE')}>Vacate</button>
    </>]} />;
}

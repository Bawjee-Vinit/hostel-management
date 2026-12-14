import List from './List';

export default function Complaints() {
  return <List path="/complaints" fields={['room', 'text']} heads={['Room', 'Complaint', 'Status']}
    row={(c, run) => [c.room, c.text, c.resolved ? 'Resolved'
      : <button onClick={() => run(`/complaints/${c._id}/resolve`)}>Mark resolved</button>]} />;
}
